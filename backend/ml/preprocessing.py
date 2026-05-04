import pandas as pd

def handle_missing_values(df: pd.DataFrame, strategy="mean"):
    after = df.copy()
    changes = []
    
    for col in df.columns:
        if df[col].isnull().sum() > 0:
            if df[col].dtype in ['int64', 'float64']:
                if strategy == "mean":
                    val = df[col].mean()
                elif strategy == "median":
                    val = df[col].median()
                else:
                    val = 0
                after[col].fillna(val, inplace=True)
                changes.append({"column": col, "strategy": strategy, "value_used": val})
            else:
                val = df[col].mode()[0]
                after[col].fillna(val, inplace=True)
                changes.append({"column": col, "strategy": "mode", "value_used": val})
                
    return after, changes

def scale_features(df: pd.DataFrame, target_col: str, method="standardization"):
    after = df.copy()
    features = [col for col in df.columns if col != target_col and df[col].dtype in ['int64', 'float64']]
    
    for col in features:
        if method == "standardization":
            mean = df[col].mean()
            std = df[col].std()
            if std > 0:
                after[col] = (df[col] - mean) / std
        elif method == "normalization":
            min_val = df[col].min()
            max_val = df[col].max()
            if max_val - min_val > 0:
                after[col] = (df[col] - min_val) / (max_val - min_val)
                
    return after

def encode_categorical(df: pd.DataFrame, target_col: str):
    after = df.copy()
    
    # 1. Handle Feature Columns (One-Hot Encoding)
    feature_cols = [col for col in df.columns if col != target_col]
    categorical_features = [col for col in feature_cols if not pd.api.types.is_numeric_dtype(df[col])]
    
    if len(categorical_features) > 0:
        after = pd.get_dummies(after, columns=categorical_features, drop_first=True)
        # Convert booleans to int
        for col in after.columns:
            if after[col].dtype == 'bool':
                after[col] = after[col].astype(int)
    
    # 2. Handle Target Column (Label Encoding if categorical)
    # Linear Regression requires a numeric target.
    if target_col in after.columns and not pd.api.types.is_numeric_dtype(after[target_col]):
        # Simple Label Encoding: convert strings to unique integers
        after[target_col] = pd.factorize(after[target_col])[0]
        
    return after

