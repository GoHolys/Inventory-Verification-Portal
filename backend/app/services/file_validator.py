"""File validation service for inventory files."""
import io
from typing import Any, Dict, List, Tuple

import pandas as pd

# Required columns for inventory files
REQUIRED_COLUMNS = [
    "Store Name",
    "Number", 
    "Status",
    "Category",
    "Type",
    "Description",
    "Cost",
    "Age",
    "Date",
]

# Status values indicating police hold
POLICE_HOLD_STATUSES = ["police hold", "held by police", "police", "law enforcement hold"]

# Status values indicating missing items
MISSING_STATUSES = ["missing", "lost", "not found", "misplaced"]


class FileValidator:
    """Service for validating inventory files."""
    
    def __init__(self, file_content: bytes, file_type: str):
        """
        Initialize validator with file content.
        
        Args:
            file_content: Raw bytes of the uploaded file
            file_type: Extension of the file (csv, xlsx)
        """
        self.file_content = file_content
        self.file_type = file_type.lower()
        self.df: pd.DataFrame = None
        self.errors: List[str] = []
        
    def parse_file(self) -> bool:
        """
        Parse the file content into a DataFrame.
        
        Returns:
            True if parsing succeeded, False otherwise
        """
        try:
            if self.file_type == "csv":
                self.df = pd.read_csv(io.BytesIO(self.file_content))
            elif self.file_type in ["xlsx", "xls"]:
                # Try to auto-detect header row for Excel files
                df_preview = pd.read_excel(
                    io.BytesIO(self.file_content), 
                    header=None, 
                    nrows=15
                )
                
                # Find the row that contains the most expected column headers
                header_row = self._find_header_row(df_preview)
                
                self.df = pd.read_excel(
                    io.BytesIO(self.file_content),
                    header=header_row
                )
            else:
                self.errors.append(f"Unsupported file type: {self.file_type}")
                return False
                
            # Normalize column names
            self.df.columns = [str(col).strip() for col in self.df.columns]
            return True
            
        except Exception as e:
            self.errors.append(f"Failed to parse file: {str(e)}")
            return False
    
    def _find_header_row(self, df_preview: pd.DataFrame) -> int:
        """Find the row index containing column headers."""
        best_row = 0
        best_match_count = 0
        
        for idx in range(min(15, len(df_preview))):
            row_values = [str(val).strip().lower() for val in df_preview.iloc[idx] if pd.notna(val)]
            match_count = sum(
                1 for col in REQUIRED_COLUMNS 
                if col.lower() in row_values or any(col.lower() in rv for rv in row_values)
            )
            if match_count > best_match_count:
                best_match_count = match_count
                best_row = idx
                
        return best_row
    
    def get_row_count(self) -> int:
        """Get number of data rows."""
        if self.df is None:
            return 0
        return len(self.df)
    
    def validate_required_columns(self) -> Tuple[bool, Dict[str, Any]]:
        """
        Validate that all required columns are present.
        
        Returns:
            Tuple of (passed, details)
        """
        if self.df is None:
            return False, {"error": "File not parsed"}
        
        file_columns = [col.lower() for col in self.df.columns]
        missing_columns = []
        found_columns = []
        
        for required in REQUIRED_COLUMNS:
            found = False
            for file_col in file_columns:
                if required.lower() in file_col or file_col in required.lower():
                    found = True
                    found_columns.append(required)
                    break
            if not found:
                missing_columns.append(required)
        
        passed = len(missing_columns) == 0
        
        return passed, {
            "required_columns": REQUIRED_COLUMNS,
            "found_columns": found_columns,
            "missing_columns": missing_columns,
            "file_columns": list(self.df.columns),
        }
    
    def validate_police_hold(self) -> Tuple[bool, Dict[str, Any]]:
        """
        Detect items that are held by police.
        
        Returns:
            Tuple of (passed, details) - passed=True means NO police hold items found
        """
        if self.df is None:
            return False, {"error": "File not parsed"}
        
        status_col = self._find_column("Status")
        if not status_col:
            return True, {"message": "Status column not found, skipping check"}
        
        police_hold_items = []
        for idx, row in self.df.iterrows():
            status = str(row.get(status_col, "")).strip().lower()
            if any(ph in status for ph in POLICE_HOLD_STATUSES):
                police_hold_items.append({
                    "row": idx + 2,  # +2 for header and 0-indexing
                    "status": row.get(status_col, ""),
                    "number": row.get(self._find_column("Number"), ""),
                    "description": row.get(self._find_column("Description"), ""),
                })
        
        passed = len(police_hold_items) == 0
        
        return passed, {
            "has_police_hold_items": not passed,
            "count": len(police_hold_items),
            "items": police_hold_items[:100],  # Limit to first 100
            "message": f"Found {len(police_hold_items)} items with police hold status" if police_hold_items else "No police hold items found",
        }
    
    def validate_missing_items(self) -> Tuple[bool, Dict[str, Any]]:
        """
        Detect missing items based on status.
        
        Returns:
            Tuple of (passed, details) - passed=True means NO missing items found
        """
        if self.df is None:
            return False, {"error": "File not parsed"}
        
        status_col = self._find_column("Status")
        if not status_col:
            return True, {"message": "Status column not found, skipping check"}
        
        missing_items = []
        for idx, row in self.df.iterrows():
            status = str(row.get(status_col, "")).strip().lower()
            if any(ms in status for ms in MISSING_STATUSES):
                missing_items.append({
                    "row": idx + 2,
                    "status": row.get(status_col, ""),
                    "number": row.get(self._find_column("Number"), ""),
                    "description": row.get(self._find_column("Description"), ""),
                })
        
        passed = len(missing_items) == 0
        
        return passed, {
            "has_missing_items": not passed,
            "count": len(missing_items),
            "items": missing_items[:100],
            "message": f"Found {len(missing_items)} missing items" if missing_items else "No missing items found",
        }
    
    def validate_cost_vs_price(self) -> Tuple[bool, Dict[str, Any]]:
        """
        Detect items where cost is lower than shelf price.
        
        Returns:
            Tuple of (passed, details) - passed=True means NO cost < price violations
        """
        if self.df is None:
            return False, {"error": "File not parsed"}
        
        cost_col = self._find_column("Cost")
        price_col = self._find_column("Price") or self._find_column("Shelf Price")
        
        if not cost_col:
            return True, {"message": "Cost column not found, skipping check"}
        if not price_col:
            return True, {"message": "Price column not found, skipping check"}
        
        violations = []
        for idx, row in self.df.iterrows():
            try:
                cost = self._parse_numeric(row.get(cost_col))
                price = self._parse_numeric(row.get(price_col))
                
                if cost is not None and price is not None and cost < price:
                    violations.append({
                        "row": idx + 2,
                        "cost": cost,
                        "price": price,
                        "difference": round(price - cost, 2),
                        "number": row.get(self._find_column("Number"), ""),
                        "description": row.get(self._find_column("Description"), ""),
                    })
            except Exception:
                continue
        
        passed = len(violations) == 0
        
        return passed, {
            "has_violations": not passed,
            "count": len(violations),
            "items": violations[:100],
            "message": f"Found {len(violations)} items where cost < price" if violations else "No cost vs price violations found",
        }
    
    def _find_column(self, target: str) -> str:
        """Find a column by partial match."""
        if self.df is None:
            return None
        
        target_lower = target.lower()
        for col in self.df.columns:
            if target_lower in str(col).lower():
                return col
        return None
    
    def _parse_numeric(self, value) -> float:
        """Parse a numeric value, handling currency symbols."""
        if pd.isna(value):
            return None
        try:
            # Remove currency symbols and commas
            cleaned = str(value).replace("$", "").replace(",", "").strip()
            return float(cleaned)
        except (ValueError, TypeError):
            return None
    
    def run_all_validations(self) -> List[Tuple[str, bool, Dict[str, Any]]]:
        """
        Run all validation rules.
        
        Returns:
            List of tuples (rule_name, passed, details)
        """
        if not self.parse_file():
            return [("file_parsing", False, {"errors": self.errors})]
        
        results = []
        
        # 1. Required columns
        passed, details = self.validate_required_columns()
        results.append(("required_columns", passed, details))
        
        # 2. Police hold items
        passed, details = self.validate_police_hold()
        results.append(("police_hold", passed, details))
        
        # 3. Missing items
        passed, details = self.validate_missing_items()
        results.append(("missing_items", passed, details))
        
        # 4. Cost vs price
        passed, details = self.validate_cost_vs_price()
        results.append(("cost_vs_price", passed, details))
        
        return results
