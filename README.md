# 🚀 ML Visualizer

An interactive, educational web application built with **D3.js** and **Vanilla JavaScript** to visualize core Machine Learning algorithms from scratch.

![ML Visualizer Banner](https://images.unsplash.com/photo-1527474305487-b87b222841cc?auto=format&fit=crop&q=80&w=1000)

## ✨ Features

- **Interactive Visualizations**: Watch algorithms learn step-by-step with smooth D3.js transitions.
- **Algorithm Sandbox**: Manipulate parameters like learning rate, K-value, and dataset size in real-time.
- **Custom Datasets**: Click on the plot to add your own data points and see how algorithms adapt.
- **Modular Architecture**: Clean, readable code structure following modern JS practices.
- **No Libraries**: All algorithms implemented using raw math (no Scikit-Learn, no TensorFlow).

## 🧠 Supported Algorithms

1. **Gradient Descent (Linear Regression)**: Visualize the minimization of the MSE cost function.
2. **K-Means Clustering**: Watch centroids converge as they group data points into clusters.
3. **Logistic Regression**: See the sigmoid decision boundary evolve during classification.
4. **Linear SVM**: Visualize the maximum-margin hyperplane and support vectors.
5. **Decision Tree**: Explore how the feature space is partitioned into rectangular sectors.
6. **K-Nearest Neighbors**: Interactive decision surface based on majority voting.

## 🛠️ Tech Stack

- **Frontend**: Vanilla HTML5, CSS3 (Custom Dark Mode)
- **Visualization**: [D3.js v7](https://d3js.org/)
- **Logic**: ES6+ JavaScript modules
- **Deployment**: Ready for GitHub Pages

## 🚀 How to Run Locally

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/ml-visualizer.git
   cd ml-visualizer
   ```

2. **Serve the files**:
   Use any local server like `http-server` or VS Code's Live Server.
   ```bash
   npx http-server
   ```

3. **Open in browser**:
   Navigate to `http://localhost:8080` (or whatever port your server provides).

## 📂 Project Structure

```text
/src
  /algorithms        # Raw math implementations
  /visualizations    # D3.js plotting logic
  /utils             # Math and helper functions
  main.js            # App entry point and UI controller
index.html           # Main structure
style.css            # Premium dark theme styling
```

## 📈 Mathematics Explained

Each algorithm contains commented code explaining the underlying math, including:
- **Gradient Descent**: Updates using partial derivatives of the cost function.
- **SVM**: Primal subgradient descent on the hinge loss objective.
- **K-Means**: Lloyd's algorithm for iterative centroid updates.
- **Decision Tree**: Gini impurity minimization for optimal splitting.

## 📦 Deployment Instructions

This app is ready for GitHub Pages. 
1. Push your code to a GitHub repository.
2. Go to **Settings > Pages**.
3. Select the `main` branch and `/root` folder.
4. Click **Save**. Your app will be live at `https://<username>.github.io/ml-visualizer/`.

---

Build with ❤️ for educational purposes.
