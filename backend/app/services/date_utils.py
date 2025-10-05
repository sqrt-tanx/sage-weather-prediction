"""Date utility functions for weather prediction"""

from datetime import datetime, timedelta
from typing import List


class DateUtils:
    """Utility functions for date operations"""
    
    @staticmethod
    def get_consecutive_dates(target_date: str, days_before: int = 3, days_after: int = 3) -> List[str]:
        """
        Get consecutive dates around a target date.
        
        Args:
            target_date: Target date in YYYY-MM-DD format
            days_before: Number of days before target date
            days_after: Number of days after target date
            
        Returns:
            List of date strings in YYYY-MM-DD format
        """
        try:
            # Parse target date
            target = datetime.strptime(target_date, "%Y-%m-%d")
            
            # Generate date range
            dates = []
            
            # Add days before target
            for i in range(days_before, 0, -1):
                date = target - timedelta(days=i)
                dates.append(date.strftime("%Y-%m-%d"))
            
            # Add target date
            dates.append(target_date)
            
            # Add days after target
            for i in range(1, days_after + 1):
                date = target + timedelta(days=i)
                dates.append(date.strftime("%Y-%m-%d"))
            
            return dates
            
        except ValueError as e:
            raise ValueError(f"Invalid date format: {target_date}. Expected YYYY-MM-DD")
    
    @staticmethod
    def format_date_for_display(date_str: str) -> str:
        """
        Format date for human-readable display.
        
        Args:
            date_str: Date in YYYY-MM-DD format
            
        Returns:
            Formatted date string
        """
        try:
            date_obj = datetime.strptime(date_str, "%Y-%m-%d")
            return date_obj.strftime("%B %d, %Y (%A)")
        except ValueError:
            return date_str