# 🌐 OpenMP Labs - Web Frontend

Beautiful, interactive web interface for running and visualizing OpenMP laboratory experiments.

## ✨ Features

- **🎨 Modern UI**: Beautiful dark theme with gradients and animations
- **📊 Interactive Charts**: Real-time performance visualization using Chart.js
- **🚀 Live Execution**: Run labs directly from the browser
- **📱 Responsive Design**: Works on desktop, tablet, and mobile
- **📖 Integrated Docs**: Access all documentation from one place
- **⚡ Real-time Output**: Stream lab execution output in terminal-style display

## 🚀 Quick Start

### Option 1: Using the Launch Script (Easiest)

```bash
./launch_frontend.sh
```

This will:
1. Check if labs are compiled
2. Start the web server
3. Open your browser automatically

### Option 2: Manual Start

```bash
# From the frontend directory
python3 server.py

# Then open your browser to:
# http://localhost:8000
```

### Option 3: Simple Python Server (No API)

```bash
# From the frontend directory
python3 -m http.server 8000

# Then open: http://localhost:8000
# Note: Labs won't run automatically, but you'll see pre-recorded results
```

## 📁 File Structure

```
frontend/
├── index.html       # Main HTML page
├── styles.css       # Modern dark theme CSS
├── script.js        # Interactive functionality
├── server.py        # Python backend server
├── launch_frontend.sh   # Convenient launcher
└── README.md        # This file
```

## 🎯 What You Can Do

### 1. Overview Dashboard
- View all labs at a glance
- See key performance metrics
- Quick access to each lab

### 2. Lab 1: Variable Clauses
- Run interactive tests for OpenMP clauses
- See output in real-time terminal
- Understand private, firstprivate, shared behaviors

### 3. Lab 2: Reduction Performance
- Execute performance benchmarks
- View interactive performance charts
- Compare reduction vs atomic vs critical

### 4. Lab 3: Prime Numbers
- Run prime number generation tests
- Visualize speedup with interactive graphs
- Compare different parallel algorithms

### 5. Documentation Hub
- Access all markdown documentation
- Quick reference for OpenMP syntax
- Complete analysis reports

## 🛠️ Technical Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Charts**: Chart.js 4.x
- **Icons**: Font Awesome 6.x
- **Backend**: Python 3 HTTP Server
- **Streaming**: Chunked Transfer Encoding

## 🎨 Design Features

### Color Scheme
- Primary: Indigo (#4f46e5)
- Secondary: Cyan (#06b6d4)
- Success: Green (#10b981)
- Warning: Amber (#f59e0b)
- Danger: Red (#ef4444)

### Components
- Animated tab navigation
- Terminal-style output display
- Interactive charts with hover effects
- Responsive card layouts
- Modern gradient buttons
- Smooth transitions and animations

## 📊 Charts

### Lab 2: Performance Comparison
- **Type**: Logarithmic bar chart
- **Data**: Execution times for different array sizes
- **Comparison**: Reduction vs Atomic vs Critical

### Lab 3: Speedup Analysis
- **Type**: Line chart
- **Data**: Speedup values across prime counts
- **Comparison**: Serial vs Sieve vs Dynamic

## 🔧 Requirements

- Python 3.6+ (for the server)
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Compiled OpenMP labs (optional - pre-recorded results available)

## 🌐 Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## 📱 Responsive Breakpoints

- Desktop: > 1024px
- Tablet: 768px - 1024px
- Mobile: < 768px

## 🚦 API Endpoints

When using `server.py`:

- `GET /` - Serve index.html
- `GET /styles.css` - Serve CSS
- `GET /script.js` - Serve JavaScript
- `POST /api/run-lab/1` - Execute Lab 1
- `POST /api/run-lab/2` - Execute Lab 2
- `POST /api/run-lab/3` - Execute Lab 3

## 💡 Tips

1. **First Time Setup**: Make sure to compile labs first:
   ```bash
   cd .. && make all
   ```

2. **Performance**: Lab 2 may take 2-3 minutes to complete

3. **Port Conflict**: If port 8000 is busy, edit `server.py` and change `PORT`

4. **Viewing Code**: Click "View Source Code" to see the C implementations

5. **Documentation**: All markdown files open in new tabs

## 🐛 Troubleshooting

### Server won't start
```bash
# Check if port 8000 is in use
lsof -i :8000

# Kill process using port
kill -9 <PID>
```

### Labs won't run
```bash
# Make sure labs are compiled
cd .. && make all

# Check permissions
ls -la ../lab*
```

### Charts not showing
- Clear browser cache
- Check browser console for errors
- Ensure Chart.js CDN is accessible

## 🎓 Learning Features

The frontend is designed to be educational:
- Clear visual hierarchy
- Color-coded results
- Inline explanations
- Performance comparisons
- Interactive exploration

## 🔮 Future Enhancements

Potential improvements:
- [ ] Custom thread count selection
- [ ] Custom array sizes for Lab 2
- [ ] Real-time progress bars
- [ ] Export results to CSV/JSON
- [ ] Side-by-side code comparison
- [ ] Performance history tracking
- [ ] Dark/Light theme toggle

## 📝 License

Part of the OpenMP Laboratory Experiments project.
Educational use encouraged!

## 🤝 Contributing

This is an educational project. Feel free to:
- Improve the UI
- Add new features
- Fix bugs
- Enhance documentation

## ⭐ Acknowledgments

- OpenMP.org for parallel programming standards
- Chart.js for beautiful visualizations
- Font Awesome for icons
- Modern CSS techniques from the community

---

**Enjoy exploring parallel programming with style! 🚀**
