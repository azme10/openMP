#!/bin/bash
# Launch script for OpenMP Labs Web Frontend

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║         OpenMP Laboratory - Web Frontend Launcher              ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Check if we're in the frontend directory
if [ ! -f "server.py" ]; then
    echo "❌ Error: server.py not found!"
    echo "   Please run this script from the frontend directory:"
    echo "   cd frontend && ./launch_frontend.sh"
    exit 1
fi

# Check if Python 3 is available
if ! command -v python3 &> /dev/null; then
    echo "❌ Error: Python 3 is not installed!"
    echo "   Please install Python 3 to run the web server."
    exit 1
fi

# Check if labs are compiled
echo "🔍 Checking lab executables..."
LAB_DIR=".."
MISSING_LABS=()

for lab in "lab1_helloworld" "lab2_reduction" "lab3_primes"; do
    if [ ! -f "${LAB_DIR}/${lab}" ]; then
        MISSING_LABS+=("$lab")
    fi
done

if [ ${#MISSING_LABS[@]} -gt 0 ]; then
    echo "⚠️  Warning: Some lab executables are missing:"
    for lab in "${MISSING_LABS[@]}"; do
        echo "   - $lab"
    done
    echo ""
    echo "Would you like to compile them now? (y/n)"
    read -r response
    if [[ "$response" =~ ^[Yy]$ ]]; then
        echo "🔨 Compiling labs..."
        (cd "$LAB_DIR" && make all)
        if [ $? -eq 0 ]; then
            echo "✅ Labs compiled successfully!"
        else
            echo "❌ Compilation failed. The frontend will show pre-recorded results."
        fi
    else
        echo "ℹ️  The frontend will show pre-recorded results."
    fi
else
    echo "✅ All lab executables found!"
fi

echo ""
echo "🚀 Starting web server..."
echo ""

# Start the server in the background
python3 server.py &
SERVER_PID=$!

# Wait a moment for server to start
sleep 2

# Check if server started successfully
if ps -p $SERVER_PID > /dev/null; then
    echo "✅ Server started successfully!"
    echo ""
    
    # Try to open browser
    URL="http://localhost:8000"
    
    if command -v xdg-open &> /dev/null; then
        echo "🌐 Opening browser..."
        xdg-open "$URL" 2>/dev/null
    elif command -v open &> /dev/null; then
        echo "🌐 Opening browser..."
        open "$URL" 2>/dev/null
    else
        echo "📝 Please open your browser and navigate to:"
        echo "   → $URL"
    fi
    
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "Server is running! Press Ctrl+C to stop."
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    
    # Wait for user to stop the server
    wait $SERVER_PID
else
    echo "❌ Failed to start server!"
    exit 1
fi
