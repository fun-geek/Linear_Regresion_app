import numpy as np

class LinearRegressionEducational:
    def __init__(self, learning_rate=0.01, n_iterations=1000):
        self.learning_rate = learning_rate
        self.n_iterations = n_iterations
        self.weights = None
        self.bias = None
        self.history = []

    def fit(self, X, y):
        # Convert to numpy arrays and ensure float64 type
        try:
            X = np.array(X, dtype=np.float64)
            y = np.array(y, dtype=np.float64)
        except Exception as e:
            raise ValueError(f"Data conversion to numeric failed: {e}")
            
        n_samples, n_features = X.shape
        if n_samples == 0:
            return

        # Initialize parameters
        self.weights = np.zeros(n_features)
        self.bias = 0
        self.history = []
        
        for i in range(self.n_iterations):
            # Hypothesis: y = Xw + b
            y_predicted = np.dot(X, self.weights) + self.bias
            
            # Compute errors
            errors = y_predicted - y
            
            # Compute cost (Mean Squared Error)
            cost = (1 / (2 * n_samples)) * np.sum(errors ** 2)
            
            # Check for divergence (NaN or Infinity)
            if np.isnan(cost) or np.isinf(cost):
                # If cost explodes, the learning rate is likely too high
                # We stop training early to avoid crashing
                break
            
            # Gradients
            dw = (1 / n_samples) * np.dot(X.T, errors)
            db = (1 / n_samples) * np.sum(errors)
            
            # Update parameters
            self.weights -= self.learning_rate * dw
            self.bias -= self.learning_rate * db
            
            # Store history for visualization
            if i % max(1, self.n_iterations // 100) == 0 or i == self.n_iterations - 1:
                self.history.append({
                    "iteration": i,
                    "cost": float(cost),
                    "weights": self.weights.tolist(),
                    "bias": float(self.bias)
                })

    def predict(self, X):
        X = np.array(X, dtype=np.float64)
        if self.weights is None:
            raise ValueError("Model must be fitted before prediction.")
        return np.dot(X, self.weights) + self.bias



    def get_formula_string(self, feature_names):
        terms = [f"{w:.4f}*{name}" for w, name in zip(self.weights, feature_names)]
        return f"y = {self.bias:.4f} + " + " + ".join(terms)
