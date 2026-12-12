# Smart Canteen Food Waste Planner

A responsive front-end web application designed to help a canteen record food preparation, monitor leftovers, estimate meal quantities, and understand food-waste trends.

## Features

- Dashboard with food-planning and waste overview
- Food inventory form to record prepared portions, leftovers, and waste weight
- LocalStorage persistence (records stay in the same browser on the same device)
- Meal demand estimator with an adjustable safety buffer
- Waste insights and practical waste-reduction recommendations
- CSV export for saved food records
- Responsive layout for desktop, tablet, and mobile

## Tech stack

- HTML5
- CSS3
- Vanilla JavaScript
- Browser LocalStorage

## Run locally

1. Download or clone this repository.
2. Open the project folder.
3. Open `index.html` in a modern web browser.

No package installation or backend server is required for this frontend demo.

## Project structure

```text
Smart-Canteen-Food-Waste-Planner/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Important implementation notes

- The meal estimator uses a simple calculation: expected visitors × meals per visitor, plus the selected safety buffer.
- The dashboard's initial KPI/chart values are illustrative demo values. Once records are added, the saved-record summaries update from the browser's LocalStorage data.
- The forecast is rule-based and is not a trained machine-learning model.
- LocalStorage is browser- and device-specific. This version does not include user accounts, cloud synchronization, or a shared database.

## Future enhancements

- Backend API and database integration
- Admin and staff login with role-based access
- Actual attendance and menu data integration
- Historical analytics and date filters
- Machine-learning demand prediction trained on real canteen data
- Food donation and surplus redistribution workflow

## License

This project is available for educational and portfolio use. Add a license file if you want to specify reuse permissions.
