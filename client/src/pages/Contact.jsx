import { useState } from "react";
import Navbar from "../components/layout/Navbar";
import "./Contact.css";

function Contact() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    subject: "",
    message: "",
  });

  const [feedback, setFeedback] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setFeedback("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    setFeedback(
      "Your form has been validated. Message delivery is not yet connected."
    );

    setForm({
      fullName: "",
      email: "",
      subject: "",
      message: "",
    });
  }

  return (
    <div className="contact-page">
      <Navbar variant="public" activePage="contact" />

      <main className="contact-main">

        {/* PAGE HEADING */}

        <section className="contact-heading">
          <h1>Get in Touch</h1>

          <p>
            Have a question about the catalogue? Send us a message.
          </p>
        </section>

        {/* CONTENT GRID */}

        <div className="contact-content">

          {/* MESSAGE FORM */}

          <section className="contact-form-card">

            <h2>Send a Message</h2>

            <form onSubmit={handleSubmit}>

              <div className="contact-form-grid">

                {/* FULL NAME */}

                <label className="contact-field">
                  <span>Full Name</span>

                  <input
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Your name"
                    autoComplete="name"
                    maxLength={100}
                    required
                  />
                </label>

                {/* EMAIL */}

                <label className="contact-field">
                  <span>Email Address</span>

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    maxLength={254}
                    required
                  />
                </label>

                {/* SUBJECT */}

                <label className="contact-field contact-field-full">
                  <span>Subject</span>

                  <input
                    type="text"
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="What is your message about?"
                    maxLength={150}
                    required
                  />
                </label>

                {/* MESSAGE */}

                <label className="contact-field contact-field-full contact-message-field">
                  <span>Message</span>

                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Write your message here..."
                    rows={6}
                    maxLength={3000}
                    required
                  />
                </label>

              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                className="contact-submit-button"
              >
                Submit Message
              </button>

              {feedback && (
                <p
                  className="contact-feedback"
                  role="status"
                >
                  {feedback}
                </p>
              )}

            </form>

          </section>

          {/* CONTACT INFORMATION */}

          <aside className="contact-information-card">

            <h2>Contact Information</h2>

            <div className="contact-information-item">
              <h3>Platform Support</h3>

              <p>
                For account, access or catalogue enquiries.
              </p>
            </div>

            <div className="contact-information-item">
              <h3>Email</h3>

              <a href="mailto:support@example.com">
                support@example.com
              </a>
            </div>

            <div className="contact-information-item">
              <h3>Frequently Asked Questions</h3>

              <p>
                Find answers to common questions.
              </p>
            </div>

          </aside>

        </div>

      </main>
    </div>
  );
}

export default Contact;