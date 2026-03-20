import { useState } from "react";
import { Link, useNavigate } from "react-router";
import Navbar from "../components/Navbar";
import ProblemFilters from "../components/ProblemFilters";
import { useProblems } from "../hooks/useProblems";
import {
  ChevronRightIcon,
  Code2Icon,
  Loader2Icon,
  LibraryIcon,
  SwordsIcon,
  GraduationCapIcon,
} from "lucide-react";
import { getDifficultyBadgeClass } from "../lib/utils";

function ProblemsPage() {
  const [filters, setFilters] = useState({ search: "", difficulty: "", tag: "" });
  const [activeTab, setActiveTab] = useState("library");
  const { data, isLoading } = useProblems(filters);
  const problems = data?.problems || [];
  const navigate = useNavigate();

  const easyProblemsCount = problems.filter((p) => p.difficulty === "Easy").length;
  const mediumProblemsCount = problems.filter((p) => p.difficulty === "Medium").length;
  const hardProblemsCount = problems.filter((p) => p.difficulty === "Hard").length;

  const handleTabClick = (tab) => {
    if (tab === "challenges") {
      navigate("/daily-challenge");
    } else {
      setActiveTab(tab);
    }
  };

  return (
    <div className="problems-page-root">
      <Navbar />

      <div className="problems-layout">
        {/* LEFT SIDEBAR */}
        <aside className="problems-sidebar">
          <button
            className={`sidebar-tab ${activeTab === "library" ? "active" : ""}`}
            onClick={() => handleTabClick("library")}
          >
            <LibraryIcon className="sidebar-tab-icon" />
            <span className="sidebar-tab-text">Library</span>
          </button>

          <button
            className={`sidebar-tab ${activeTab === "challenges" ? "active" : ""}`}
            onClick={() => handleTabClick("challenges")}
          >
            <SwordsIcon className="sidebar-tab-icon" />
            <span className="sidebar-tab-text">Challenges</span>
          </button>
        </aside>

        {/* MAIN CONTENT */}
        <main className="problems-main">
          {/* FILTERS */}
          <div className="problems-filters-bar">
            <ProblemFilters filters={filters} onFilterChange={setFilters} />
          </div>

          {/* STATS BAR */}
          <div className="problems-stats-bar">
            <div className="stat-chip">
              <span className="stat-chip-label">All</span>
              <span className="stat-chip-value">{problems.length}</span>
            </div>
            <div className="stat-chip easy">
              <span className="stat-chip-label">Easy</span>
              <span className="stat-chip-value">{easyProblemsCount}</span>
            </div>
            <div className="stat-chip medium">
              <span className="stat-chip-label">Medium</span>
              <span className="stat-chip-value">{mediumProblemsCount}</span>
            </div>
            <div className="stat-chip hard">
              <span className="stat-chip-label">Hard</span>
              <span className="stat-chip-value">{hardProblemsCount}</span>
            </div>
          </div>

          {/* PROBLEMS TABLE */}
          {isLoading ? (
            <div className="problems-loading">
              <Loader2Icon className="problems-spinner" />
            </div>
          ) : (
            <div className="problems-table">
              {/* Table Header */}
              <div className="problems-table-header">
                <span className="col-status"></span>
                <span className="col-title">Title</span>
                <span className="col-category">Category</span>
                <span className="col-difficulty">Difficulty</span>
                <span className="col-action"></span>
              </div>

              {/* Table Rows */}
              {problems.map((problem, index) => (
                <Link
                  key={problem._id}
                  to={`/problem/${problem._id}`}
                  className={`problems-table-row ${index % 2 === 0 ? "even" : ""}`}
                >
                  <span className="col-status">
                    <Code2Icon className="row-icon" />
                  </span>
                  <span className="col-title">
                    <span className="row-title">{problem.title}</span>
                    {problem.tags?.length > 0 && (
                      <span className="row-tags">
                        {problem.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="row-tag">{tag}</span>
                        ))}
                      </span>
                    )}
                  </span>
                  <span className="col-category">{problem.category}</span>
                  <span className={`col-difficulty diff-${problem.difficulty?.toLowerCase()}`}>
                    {problem.difficulty}
                  </span>
                  <span className="col-action">
                    <ChevronRightIcon className="row-chevron" />
                  </span>
                </Link>
              ))}

              {problems.length === 0 && (
                <div className="problems-empty">
                  No problems found matching your filters
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default ProblemsPage;
