
import { useEffect, useState } from "react";
import "./App.css";

const requestLocations = async () => {
  const response = await fetch("http://localhost:5000/api/locations");
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to load locations.");
  }

  return result.data || [];
};

function App() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationsError, setLocationsError] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [peopleWaiting, setPeopleWaiting] = useState("");
  const [waitMinutes, setWaitMinutes] = useState("");
  const [message, setMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [reports, setReports] = useState({});

  const showLocationsError = (error) => {
    console.error("Error fetching locations:", error);
    setLocationsError(
      "We couldn't load locations from the backend. Check that the backend is running, then try again."
    );
  };

  const fetchLocations = () => {
    setLoading(true);
    setLocationsError("");

    requestLocations()
      .then(setLocations)
      .catch(showLocationsError)
      .finally(() => setLoading(false));
  };

  const fetchReports = async (locationId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/reports/${locationId}`
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load queue reports.");
      }

      setReports((previous) => ({
        ...previous,
        [locationId]: { status: "success", data: result },
      }));
    } catch (error) {
      console.error("Error fetching reports:", error);
      setReports((previous) => ({
        ...previous,
        [locationId]: {
          status: "error",
          message: "Queue updates couldn't be loaded.",
        },
      }));
    }
  };

  const retryReports = (locationId) => {
    setReports((previous) => ({
      ...previous,
      [locationId]: { status: "loading" },
    }));

    void fetchReports(locationId);
  };

  useEffect(() => {
    let active = true;

    requestLocations()
      .then((data) => {
        if (active) setLocations(data);
      })
      .catch((error) => {
        if (active) showLocationsError(error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    locations.forEach((location) => {
      void fetchReports(location._id);
    });
  }, [locations]);

  const loadedReports = Object.values(reports)
    .filter((report) => report.status === "success")
    .map((report) => report.data);

  const totalReports = loadedReports.reduce(
    (total, report) => total + (report.reportCount || 0),
    0
  );

  const highCrowdLocations = loadedReports.filter(
    (report) => report.reportCount > 0 && report.crowdLevel === "High"
  ).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);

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
        throw new Error(
          result.message || "We couldn't submit your report. Please try again."
        );
      }

      setMessage({
        type: "success",
        text: "Thanks! Your queue update has been submitted.",
      });

      setPeopleWaiting("");
      setWaitMinutes("");

      await fetchReports(selectedLocation);
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.message === "Failed to fetch"
            ? "We couldn't reach the backend. Check your connection and try again."
            : error.message,
      });
    } finally {
      setSubmitting(false);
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
            <div className="feedback-panel" role="status" aria-live="polite">
              <span className="loading-spinner" aria-hidden="true" />
              <div>
                <h3>Finding locations</h3>
                <p>Loading places and their latest queue updates...</p>
              </div>
            </div>
          ) : locationsError ? (
            <div className="feedback-panel feedback-error" role="alert">
              <div>
                <h3>Locations are temporarily unavailable</h3>
                <p>{locationsError}</p>
              </div>
              <button
                type="button"
                className="retry-button"
                onClick={fetchLocations}
              >
                Try again
              </button>
            </div>
          ) : locations.length === 0 ? (
            <div className="feedback-panel empty-state">
              <span className="empty-icon" aria-hidden="true">⌖</span>
              <div>
                <h3>No locations to explore yet</h3>
                <p>
                  There aren't any active locations available right now.
                  Please check back soon.
                </p>
              </div>
            </div>
          ) : (
            <div className="location-grid">
              {locations.map((location) => {
                const reportState = reports[location._id];
                const report = reportState?.data;

                return (
                  <div className="location-card" key={location._id}>
                    <span className="location-category">
                      {location.category}
                    </span>

                    <h3>{location.name}</h3>
                    <p>{location.address}</p>

                    {reportState?.status === "loading" || !reportState ? (
                      <div className="report-feedback" role="status">
                        <span
                          className="loading-spinner small"
                          aria-hidden="true"
                        />
                        <span>Loading recent queue updates...</span>
                      </div>
                    ) : reportState.status === "error" ? (
                      <div className="report-feedback report-error" role="alert">
                        <span>{reportState.message}</span>
                        <button
                          type="button"
                          className="inline-retry"
                          onClick={() => retryReports(location._id)}
                        >
                          Retry
                        </button>
                      </div>
                    ) : report.reportCount > 0 ? (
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
                      <div className="no-reports-state">
                        <span className="crowd-status no">
                          No recent reports
                        </span>
                        <p>
                          Be the first to share a queue update for this location.
                        </p>
                      </div>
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
            <label htmlFor="selectedLocation">Select location</label>
            <select
              id="selectedLocation"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              required
              disabled={
                loading || locations.length === 0 || Boolean(locationsError)
              }
            >
              <option value="">Choose a location</option>
              {locations.map((location) => (
                <option key={location._id} value={location._id}>
                  {location.name}
                </option>
              ))}
            </select>

            <label htmlFor="peopleWaiting">People waiting</label>
            <input
              id="peopleWaiting"
              type="number"
              min="0"
              value={peopleWaiting}
              onChange={(e) => setPeopleWaiting(e.target.value)}
              placeholder="For example, 15"
              required
            />

            <label htmlFor="waitMinutes">
              Estimated waiting time (minutes)
            </label>
            <input
              id="waitMinutes"
              type="number"
              min="0"
              value={waitMinutes}
              onChange={(e) => setWaitMinutes(e.target.value)}
              placeholder="For example, 30"
              required
            />

            {locations.length === 0 && !loading && !locationsError && (
              <p className="form-hint">
                You can submit a report once a location is available.
              </p>
            )}

            <button
              type="submit"
              disabled={
                submitting ||
                loading ||
                locations.length === 0 ||
                Boolean(locationsError)
              }
            >
              {submitting
                ? "Submitting your update..."
                : "Submit community report →"}
            </button>

            {message && (
              <p
                className={`message message-${message.type}`}
                role={message.type === "error" ? "alert" : "status"}
                aria-live="polite"
              >
                {message.text}
              </p>
            )}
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
