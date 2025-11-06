@echo off
echo Starting AI Application Analyzer...
echo.

echo Installing backend dependencies...
cd backend
pip install -r requirements.txt
echo.

echo Starting backend server...
start "Backend Server" cmd /k "python main.py"
echo Backend server starting on http://localhost:8000
echo.

echo Installing frontend dependencies...
cd ..\frontend
call npm install
echo.

echo Starting frontend development server...
start "Frontend Server" cmd /k "npm run dev"
echo Frontend server starting on http://localhost:5173
echo.

echo Both servers are starting...
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
echo.
pause
