import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function ReactModal() {
  const [open, setOpen] = useState(false);
  const [aiInformation, setAiInformation] = useState(false);
  const [promptLogging, setPromptLogging] = useState(false);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [error, setError] = useState("");
  const triggerRef = useRef(null);
  const closeRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    searchInputRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }

      if (event.key === "Tab") {
        const dialog = document.querySelector(".react-modal");
        const focusable = Array.from(
          dialog?.querySelectorAll(
            'button:not([disabled]), summary, [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ) || [],
        ).filter((element) => element.getClientRects().length > 0);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus();
    };
  }, [open]);

  async function handleSubmit(event) {
    event.preventDefault();
    const question = query.trim();
    if (!question || searching) return;

    setSearching(true);
    setSearchResult(null);
    setError("");

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: question, logPrompt: promptLogging }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Resource search failed.");
      }
      setSearchResult(payload);
    } catch (requestError) {
      setError(requestError.message || "Unable to search resources.");
    } finally {
      setSearching(false);
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="react-modal-trigger"
        onClick={() => setOpen(true)}
      >
        AI Search
      </button>

      {open &&
        createPortal(
          <div
            className="react-modal-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setOpen(false);
            }}
          >
            <section
              className="react-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="react-modal-title"
            >
              {!aiInformation && (
                <>
                  <button
                    ref={closeRef}
                    type="button"
                    className="react-modal-close"
                    aria-label="Close modal"
                    onClick={() => setOpen(false)}
                  >
                    &times;
                  </button>
                  <h2 id="react-modal-title">Search Chaplaincy Resources</h2>
                  <p className="react-search-intro">
                    Ask a question to find relevant resources.
                  </p>
                  <form className="react-search-form" onSubmit={handleSubmit}>
                    <label
                      className="react-search-label"
                      htmlFor="react-search-input"
                    >
                      Your question
                    </label>
                    <div className="react-search-controls">
                      <input
                        ref={searchInputRef}
                        id="react-search-input"
                        type="search"
                        maxLength={500}
                        required
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="What would you like to find?"
                      />
                      <div className="react-search-actions">
                        <label className="react-prompt-logging">
                          <input
                            type="checkbox"
                            checked={promptLogging}
                            disabled={searching}
                            onChange={(event) =>
                              setPromptLogging(event.target.checked)
                            }
                          />
                          <span>Log prompts to file</span>
                        </label>
                        <button
                          type="submit"
                          className="react-modal-action"
                          disabled={searching}
                        >
                          {searching ? "Searching..." : "Search"}
                        </button>
                      </div>
                    </div>
                  </form>
                  <button
                    type="button"
                    className="react-ai-disclosure"
                    onClick={() => setAiInformation(true)}
                  >
                    Click for more information on AI usage
                  </button>
                  <div className="react-search-feedback" aria-live="polite">
                    {searching && (
                      <p className="react-search-status">
                        Searching resources...
                      </p>
                    )}
                    {error && (
                      <p className="react-search-error" role="alert">
                        {error}
                      </p>
                    )}
                    {searchResult?.sentence && (
                      <p className="react-search-summary">
                        {searchResult.sentence}
                      </p>
                    )}
                    {searchResult?.notice && (
                      <p className="react-search-notice">
                        {searchResult.notice}
                      </p>
                    )}
                    {searchResult?.links?.length > 0 && (
                      <ol className="react-search-results">
                        {searchResult.links.map((link) => (
                          <li key={link.url}>
                            <a href={link.url} target="_blank" rel="noreferrer">
                              {link.title}
                            </a>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                  <section
                    className="react-faq"
                    aria-labelledby="react-faq-title"
                  >
                    <h2 id="react-faq-title" className="react-faq-title">
                      Frequently Asked Questions
                    </h2>
                    <div className="react-faq-list">
                      <details className="react-faq-item" name="react-faq">
                        <summary className="react-faq-question">
                          Can I publicize an event, program, or job listing on
                          the Lab's site?
                        </summary>
                        <div className="react-faq-answer">
                          <p>Yes! There are just a few guidelines:</p>
                          <ol>
                            <li>
                              Your event or program must be in line with{" "}
                              <a
                                href="http://chaplaincyinnovation.org/about/mission-and-history"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                the Lab's principles
                              </a>
                              .
                            </li>
                            <li>
                              Events and programs that are
                              non-revenue-generating may be publicized at no
                              cost.
                            </li>
                            <li>
                              Revenue-generating events and programs, as well as
                              job postings, may be publicized at the nominal
                              rates indicated{" "}
                              <a href="https://chaplaincyinnovation.org/wp-content/uploads/2022/07/CIL-Rate-Sheet-rev.-2022-04.pdf">
                                in the rate sheet
                              </a>
                              , to cover the Lab's staff and web costs.
                            </li>
                          </ol>
                        </div>
                      </details>

                      <details className="react-faq-item" name="react-faq">
                        <summary className="react-faq-question">
                          Does the Lab only focus on spiritual care in the
                          United States?
                        </summary>
                        <div className="react-faq-answer">
                          <p>
                            Chaplaincy and other forms of spiritual care are a
                            global field, with colleagues working together from
                            many different places and spiritual needs differing
                            from place to place. For the time being, the Lab is
                            focusing on institutions and events in the United
                            States. However, we remain aware of international
                            developments and look forward to broadening our
                            focus in approximately 12 months' time.
                          </p>
                        </div>
                      </details>

                      <details className="react-faq-item" name="react-faq">
                        <summary className="react-faq-question">
                          I'd like to write about the Lab or interview its
                          leadership. What can I do?
                        </summary>
                        <div className="react-faq-answer">
                          <p>
                            We're always happy to talk with anyone interested in
                            spiritual care! Media inquiries should be directed
                            to{" "}
                            <a href="mailto:michael@chaplaincyinnovation.org">
                              Michael Skaggs
                            </a>
                            .
                          </p>
                        </div>
                      </details>

                      <details className="react-faq-item" name="react-faq">
                        <summary className="react-faq-question">
                          Is the Lab a non-profit organization?
                        </summary>
                        <div className="react-faq-answer">
                          <p>
                            Chaplaincy Innovation Lab is fiscally sponsored by{" "}
                            <a
                              href="http://commonweal.org"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Commonweal
                            </a>
                            .
                          </p>
                        </div>
                      </details>

                      <details className="react-faq-item" name="react-faq">
                        <summary className="react-faq-question">
                          What is the relationship between the Chaplaincy
                          Innovation Lab and Transforming Chaplaincy?
                        </summary>
                        <div className="react-faq-answer">
                          <p>
                            Much of the Lab's approach to chaplaincy was
                            inspired by the work pioneered by{" "}
                            <a
                              href="http://www.transformchaplaincy.org/"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Transforming Chaplaincy
                            </a>
                            : fostering best practices in spiritual care with
                            the support of empirical research. A number of
                            individual connections sustain the relationship, as
                            well. George Fitchett, Transforming Chaplaincy's
                            director, is a{" "}
                            <a
                              href="http://chaplaincyinnovation.org/about/who-we-are"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Senior Advisor
                            </a>{" "}
                            to the Lab as well as a{" "}
                            <a
                              href="http://chaplaincyinnovation.org/projects/spiritual-care-icu"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              project leader
                            </a>
                            .{" "}
                            <a
                              href="http://www.wendycadge.com/"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Wendy Cadge
                            </a>
                            , the Lab's co-founder, continues to advise
                            Transforming Chaplaincy. The two organizations are
                            separate and distinct, with Transforming Chaplaincy
                            leading research in healthcare chaplaincy and the
                            Chaplaincy Innovation Lab gathering the broad field
                            of spiritual care into one place.
                          </p>
                        </div>
                      </details>
                    </div>
                  </section>{" "}
                </>
              )}
              {aiInformation && (
                <>
                  <button
                    type="button"
                    className="react-modal-back"
                    aria-label="Back modal"
                    onClick={() => setAiInformation(false)}
                  >
                    &#8592;
                  </button>
                  <h2>AI usage</h2>
                  <p>
                    Your question is sent to Google Cloud Vertex AI to identify
                    related search terms and generate a sentence about matching
                    resources. If “Log prompts to file” is checked when you
                    search, the question and a timestamp are also saved to a
                    local JSONL file on the server. Leave it unchecked to
                    disable file logging. Avoid entering sensitive or
                    confidential information.
                  </p>
                </>
              )}
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}
