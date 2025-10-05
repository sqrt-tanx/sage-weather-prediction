# Data Export Component

A comprehensive data export component for the Sage dashboard that allows users to download both NASA climate data and weather predictions as CSV files.

## Features

### 🌍 Data Sources

- **NASA Climate Data**: Historical weather data with customizable year ranges
- **Weather Predictions**: Your predicted data for target dates

### 📊 Export Options

- **Parameter Selection**: Choose which weather parameters to include
- **Date Filtering**: Select specific years or year ranges for NASA data
- **CSV Format**: Download data in clean, structured CSV format

### 🎯 Available Parameters

#### NASA Climate Data

- Temperature at 2 Meters (T2M)
- Relative Humidity at 2 Meters (RH2M)
- Wind Speed at 2 Meters (WS2M)
- Precipitation Corrected (PRECTOTCORR)
- Cloud Amount (CLOUD_AMT)
- Snow Depth (SNODP)
- Maximum Temperature at 2 Meters (T2M_MAX)
- Minimum Temperature at 2 Meters (T2M_MIN)

#### Prediction Data

- Temperature at 2 Meters (T2M)
- Relative Humidity at 2 Meters (RH2M)
- Wind Speed at 2 Meters (WS2M)
- Precipitation Corrected (PRECTOTCORR)
- Cloud Amount (CLOUD_AMT)
- Snow Depth (SNODP)
- Maximum Temperature at 2 Meters (T2M_MAX)
- Minimum Temperature at 2 Meters (T2M_MIN)

## How to Use

### 1. Access the Component

Navigate to the Dashboard and click on the "Data Export" tab in the sidebar.

### 2. Select Data Source

Choose between:

- **NASA Climate Data**: For historical weather patterns
- **Your Weather Prediction**: For your specific prediction data

### 3. Configure Date Range (NASA Data Only)

- **Year Range**: Select start and end years
- **Specific Year**: Choose a single year

### 4. Select Parameters

- Use checkboxes to select which parameters to export
- Use "Select All" / "Deselect All" for quick selection

### 5. Download

Click "Download CSV" to generate and save the file to your device.

## Testing the Component

### Loading Test Data

To test the component with sample data:

1. Open your browser's developer console
2. Load the test data loader script:
   ```javascript
   // Copy and paste the content from /src/utils/testDataLoader.js
   ```
3. Run the load function:
   ```javascript
   loadTestData();
   ```

### Available Test Functions

- `loadTestData()`: Load sample NASA and prediction data
- `clearTestData()`: Remove all test data
- `checkCurrentData()`: View current sessionStorage contents

## Data Structure

### Expected SessionStorage Keys

- `Prediction`: Contains weather prediction data AND NASA data nested inside
- `userQuery`: Contains user query information

### Prediction Data Structure

The prediction data contains:

1. **Predicted values**: Stored inside the `predictions` object with complex nested structure
2. **NASA data**: Nested inside as `nasa_data` property
3. **Metadata**: target_date, location, requested_parameters at root level

### Actual Prediction Data Format

```json
{
  "target_date": "2025-10-03",
  "location": {
    "latitude": 23.8103,
    "longitude": 90.4125
  },
  "requested_parameters": ["T2M", "RH2M", "WS2M", "PRECTOTCORR"],

  "predictions": {
    "T2M": {
      "parameter_code": "T2M",
      "name": "temperature",
      "display_name": "Temperature at 2 Meters",
      "unit": "°C",
      "value": 27.68,                    // <- Actual predicted value
      "sample_count": 44,
      "statistics": {
        "min_value": 25.72,
        "max_value": 29.97,
        "std_value": 0.94
      },
      "year_range": "1981-2024",
      "weighting_info": { ... }
    },
    "RH2M": {
      "parameter_code": "RH2M",
      "name": "humidity",
      "display_name": "Relative Humidity at 2 Meters",
      "unit": "%",
      "value": 88.6,                     // <- Actual predicted value
      "sample_count": 44,
      // ... more metadata
    }
  },

  "nasa_data": {                         // NASA historical data
    "records": [
      {
        "YEAR": 1981,
        "MO": 1,
        "DY": 7,
        "T2M": 19.68,
        "RH2M": 82.04,
        "WS2M": 2.01,
        "PRECTOTCORR": 7.58,
        "CLOUD_AMT": null,
        "SNODP": 0.0,
        "T2M_MAX": 26.15,
        "T2M_MIN": 15.63
      }
    ]
  }
}
```

### Available Prediction Parameters

- **T2M**: Temperature at 2 Meters (°C)
- **RH2M**: Relative Humidity at 2 Meters (%)
- **WS2M**: Wind Speed at 2 Meters (m/s)
- **PRECTOTCORR**: Precipitation Corrected (mm/day)
- **CLOUD_AMT**: Cloud Amount
- **SNODP**: Snow Depth
- **T2M_MAX**: Maximum Temperature at 2 Meters (°C)
- **T2M_MIN**: Minimum Temperature at 2 Meters (°C)

## Component Features

### 🎨 User Interface

- **Responsive Design**: Works on desktop and mobile
- **Dark/Light Theme**: Follows app theme preferences
- **Intuitive Layout**: Clean, organized interface
- **Visual Feedback**: Loading states and status indicators

### 🛡️ Data Validation

- **Empty Data Handling**: Graceful handling of missing data
- **Parameter Validation**: Ensures valid selections
- **Year Range Validation**: Prevents invalid date ranges

### 📁 File Management

- **Descriptive Naming**: Files named with location coordinates
  - NASA data: `nasa_data_lat_{latitude}_long_{longitude}.csv`
  - Prediction data: `sage_predicted_data_lat_{latitude}_long_{longitude}.csv`
- **CSV Format**: Standard comma-separated values
- **Proper Encoding**: UTF-8 encoding for compatibility

## Example Filenames

For location at latitude 23.8103, longitude 90.4125:

- **NASA Data**: `nasa_data_lat_23.8103_long_90.4125.csv`
- **Prediction Data**: `sage_predicted_data_lat_23.8103_long_90.4125.csv`

## Technical Implementation

### Dependencies

- React 18+
- Lucide React (for icons)
- Theme Context (for dark/light mode)

### Key Features

- **useMemo**: Optimized parameter objects
- **useEffect**: Efficient data loading
- **Responsive Grid**: CSS Grid layout
- **File Download**: Blob-based file generation

## Troubleshooting

### No Data Available

- Ensure sessionStorage contains valid data
- Check browser console for errors
- Use test data loader to verify functionality

### Download Issues

- Check browser's download permissions
- Ensure popup blockers aren't interfering
- Verify JavaScript is enabled

### Parameter Selection

- At least one parameter must be selected
- Data must be available for selected years
- Check that data source contains expected parameters

## Integration

The component is integrated into the dashboard at:

- **File**: `/src/components/Dashboard/DataExport.jsx`
- **Dashboard**: Added as "Data Export" tab
- **Route**: Accessible via dashboard navigation

## Future Enhancements

Potential improvements:

- Additional export formats (JSON, Excel)
- Advanced filtering options
- Data visualization preview
- Batch download for multiple date ranges
- Email export functionality
