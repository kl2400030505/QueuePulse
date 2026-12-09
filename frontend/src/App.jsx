
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState("");
  const [peopleWaiting, setPeopleWaiting] = useState("");
  const [waitMinutes, setWaitMinutes] = useState("");
  const [message, setMessage] = useState("");
  const [reports, setReports] = useState({});

  const fetchLocations = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/locations");
      const result = await response.json();
      setLocations(result.data || []);
    } catch (error) {
      console.error("Error fetching locations:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async (locationId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/reports/${locationId}`
      );
      const result = await response.json();

      if (response.ok) {
        setReports((previous) => ({
          ...previous,
          [locationId]: result,
        }));
      }
    } catch (error) {
      console.error("Error fetching reports:", error);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  useEffect(() => {
    locations.forEach((location) => fetchReports(location._id));
  }, [locations]);

  const totalReports = Object.values(reports).reduce(
    (total, report) => total + (report.reportCount || 0),
    0
  );

  const highCrowdLocations = Object.values(reports).filter(
    (report) => report.reportCount > 0 && report.crowdLevel === "High"
  ).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: selectedLocation,
          peopleWaiting: Number(peopleWaiting),
          estimatedWaitMinutes: Number(waitMinutes),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to submit report");
      }

      setMessage("Your report has been submitted successfully!");
      setPeopleWaiting("");
      setWaitMinutes("");

      await fetchReports(selectedLocation);
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <span className="brand-icon">✳</span>
          <div>
            <h1>QueuePulse</h1>
            <small>SMART QUEUE INTELLIGENCE</small>
          </div>
        </div>

        <nav className="navigation">
          <a href="#home">Home</a>
          <a href="#locations">Locations</a>
          <a href="#report">Share an Update</a>
        </nav>
      </header>

      <main className="container">
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">A BETTER WAY TO PLAN YOUR VISIT</span>
            <h2>
              Your time matters.
              <br />
              <span>Know before you go.</span>
            </h2>
            <p>
              Get a clearer picture of queues around you through
              updates shared by the community.
            </p>
            <a href="#locations" className="hero-button">
              Explore locations →
            </a>
          </div>

          <div className="hero-decoration">
            <div className="decor-circle">✳</div>
            <div className="decor-note">
              <strong>Community powered</strong>
              <span>Better visits start here.</span>
            </div>
          </div>
        </section>

        <section className="overview">
          <div className="section-heading">
            <div>
              <span className="eyebrow">AT A GLANCE</span>
              <h2>Your queue overview</h2>
            </div>
            <span className="overview-note">Based on recent reports</span>
          </div>

          <div className="summary-grid">
            <div className="summary-card">
              <span className="summary-icon">⌖</span>
              <p>Listed locations</p>
              <h3>{locations.length}</h3>
              <small>Places you can explore</small>
            </div>

            <div className="summary-card">
              <span className="summary-icon">◷</span>
              <p>Community reports</p>
              <h3>{totalReports}</h3>
              <small>Reports from the last 30 minutes</small>
            </div>

            <div className="summary-card">
              <span className="summary-icon">↗</span>
              <p>High crowd locations</p>
              <h3>{highCrowdLocations}</h3>
              <small>Based on recent submissions</small>
            </div>
          </div>
        </section>

        <section className="locations-section" id="locations">
          <div className="section-heading">
            <div>
              <span className="eyebrow">FIND YOUR DESTINATION</span>
              <h2>Explore locations</h2>
              <p className="subtitle">
                See what the community is reporting before you visit.
              </p>
            </div>
          </div>

          {loading ? (
            <p>Loading locations...</p>
          ) : locations.length === 0 ? (
            <p>No locations available yet.</p>
          ) : (
            <div className="location-grid">
              {locations.map((location) => {
                const report = reports[location._id];

                return (
                  <div className="location-card" key={location._id}>
                    <span className="location-category">
                      {location.category}
                    </span>

                    <h3>{location.name}</h3>
                    <p>{location.address}</p>

                    {report ? (
                      <>
                        <div className="stats">
                          <p>
                            People waiting
                            <strong>{report.averagePeople}</strong>
                          </p>
                          <p>
                            Average wait
                            <strong>{report.averageWaitTime} min</strong>
                          </p>
                        </div>

                        <span
                          className={`crowd-status ${
                            report.reportCount > 0
                              ? report.crowdLevel.toLowerCase()
                              : "no"
                          }`}
                        >
                          {report.reportCount > 0
                            ? `${report.crowdLevel} crowd`
                            : "No recent reports"}
                        </span>

                        <p className="report-count">
                          {report.reportCount} recent reports
                        </p>
                      </>
                    ) : (
                      <span className="status">Checking reports...</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          <p className="disclaimer">
            Crowd levels are estimates based on community-submitted reports
            from the last 30 minutes. They are not guaranteed live measurements.
          </p>
        </section>

        <section className="report-section" id="report">
          <span className="eyebrow">HELP THE COMMUNITY</span>
          <h2>Share what you see</h2>
          <p className="subtitle">
            Just visited a location? Share the queue situation to help
            someone plan their visit.
          </p>

          <form className="report-form" onSubmit={handleSubmit}>
            <label>Select location</label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              required
            >
              <option value="">Choose a location</option>
              {locations.map((location) => (
                <option key={location._id} value={location._id}>
                  {location.name}
                </option>
              ))}
            </select>

            <label>People waiting</label>
            <input
              type="number"
              min="0"
              value={peopleWaiting}
              onChange={(e) => setPeopleWaiting(e.target.value)}
              placeholder="For example, 15"
              required
            />

            <label>Estimated waiting time (minutes)</label>
            <input
              type="number"
              min="0"
              value={waitMinutes}
              onChange={(e) => setWaitMinutes(e.target.value)}
              placeholder="For example, 30"
              required
            />

            <button type="submit">Submit community report →</button>

            {message && <p className="message">{message}</p>}
          </form>
        </section>
      </main>

      <footer className="footer">
        <h2>QueuePulse <span>✳</span></h2>
        <p>Making everyday visits a little easier.</p>
        <small>Community-powered queue intelligence.</small>
      </footer>
    </div>
  );
}

export default App;
