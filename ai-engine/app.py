from flask import Flask, request, jsonify
import numpy as np
from sklearn.cluster import KMeans
from sklearn.linear_model import LinearRegression
import warnings

warnings.filterwarnings('ignore') # ignores sklearn warnings

app = Flask(__name__)

@app.route('/analyze', methods=['POST'])
def analyze():
    data = request.json
    sessions = data.get('sessions', [])

    if not sessions or len(sessions) < 3:
        return jsonify({
            "insights": ["Log at least 3 sessions to generate AI-driven cluster insights!"]
        })

    # AI Goal 1: Find best study time and session length mapping Distraction & Focus
    features = []
    
    for s in sessions:
        try:
            from datetime import datetime
            time_str = s.get('startTime')
            if time_str.endswith('Z'):
                time_str = time_str[:-1]
            dt = datetime.fromisoformat(time_str)
            hour = dt.hour
            dur = s.get('duration', 0)
            score = s.get('focusScore', 0)
            distractions = s.get('distractionCount', 0)
            features.append([hour, dur, score, distractions])
        except Exception:
            pass

    if len(features) < 3:
         return jsonify({"insights": ["Not enough valid data points for AI analysis."]})

    X = np.array(features)
    
    # 1. Clustering grouping for best study time & session length
    # Normalize features slightly to balance hour(0-24) vs duration(0-300) vs score(0-10)
    # Simple logic: we just want cluster centers
    n_clusters = min(3, len(features))
    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    kmeans.fit(X)

    insights = []
    centroids = kmeans.cluster_centers_
    # centroid = [avg_hour, avg_duration, avg_score, avg_distractions]

    # Find the cluster with highest average focus score AND lowest relative distractions
    # We create a simple heuristic "fitness_score = avg_score - (avg_distractions * 0.5)" for each centroid
    cluster_fitness = [c[2] - (c[3] * 0.5) for c in centroids]
    best_cluster_idx = np.argmax(cluster_fitness)
    best_centroid = centroids[best_cluster_idx]
    
    best_hour = int(best_centroid[0])
    best_dur = int(best_centroid[1])
    
    time_of_day = "morning"
    if 12 <= best_hour < 17: time_of_day = "afternoon"
    elif 17 <= best_hour < 21: time_of_day = "evening"
    elif best_hour >= 21 or best_hour < 5: time_of_day = "night"

    insights.append(f"AI Prediction: Your optimal focus state occurs in the {time_of_day} (around {best_hour}:00).")
    insights.append(f"AI Recommendation: Set your timer for {int(best_dur)} minutes. This length yields your highest focus with minimal distractions.")

    # 2. Linear Regression (Duration vs Focus/Distractions)
    durations = X[:, 1].reshape(-1, 1)
    distractions = X[:, 3]
    
    # Predict if longer sessions cause exponentially more distractions
    reg = LinearRegression().fit(durations, distractions)
    coef = reg.coef_[0]

    if coef > 0.05:
         insights.append(f"Focus Improvement Tip: The AI noticed that your distractions increase significantly for every extra 20 minutes you study. Take smaller breaks frequently!")
    elif coef < 0:
         insights.append(f"Focus Improvement Tip: You get less distracted the longer you study. You have great deep-work stamina!")

    return jsonify({"insights": insights})

if __name__ == '__main__':
    app.run(port=5001, debug=True)
