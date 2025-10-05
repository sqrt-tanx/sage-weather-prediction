import React, { useRef, useState, useEffect } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

const DateInput = ({ dateData, setDateData, isValid }) => {
  const { isDark } = useTheme();
  const monthRef = useRef(null);
  const yearRef = useRef(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [yearPage, setYearPage] = useState(0);
  const calendarRef = useRef(null);

  // Close calendar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        setShowCalendar(false);
        setShowYearPicker(false);
        setShowMonthPicker(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleDayChange = (e) => {
    const value = e.target.value;
    // CORRECT: Only check for length and numeric characters
    if (value.length <= 2 && /^\d*$/.test(value)) {
      setDateData((prev) => ({ ...prev, day: value }));
      if (value.length === 2) {
        monthRef.current?.focus();
      }
    }
  };

  const handleMonthChange = (e) => {
    const value = e.target.value;
    // CORRECT: Only check for length and numeric characters
    if (value.length <= 2 && /^\d*$/.test(value)) {
      setDateData((prev) => ({ ...prev, month: value }));
      if (value.length === 2) {
        yearRef.current?.focus();
      }
    }
  };

  const handleYearChange = (e) => {
    const value = e.target.value;
    // CORRECT: Only check for length and numeric characters
    if (value.length <= 4 && /^\d*$/.test(value)) {
      setDateData((prev) => ({ ...prev, year: value }));
    }
  };

  const toggleCalendar = () => {
    setShowCalendar(!showCalendar);
  };

  const handleCalendarDateSelect = (selectedDate) => {
    const day = selectedDate.getDate().toString();
    const month = (selectedDate.getMonth() + 1).toString();
    const year = selectedDate.getFullYear().toString();

    setDateData({ day, month, year });
    setShowCalendar(false);
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(calendarDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCalendarDate(newDate);
  };

  const navigateYear = (direction) => {
    const newDate = new Date(calendarDate);
    newDate.setFullYear(newDate.getFullYear() + direction);
    setCalendarDate(newDate);
  };

  const goToToday = () => {
    setCalendarDate(new Date());
  };

  const selectYear = (year) => {
    const newDate = new Date(calendarDate);
    newDate.setFullYear(year);
    setCalendarDate(newDate);
    setShowYearPicker(false);
  };

  const selectMonth = (monthIndex) => {
    const newDate = new Date(calendarDate);
    newDate.setMonth(monthIndex);
    setCalendarDate(newDate);
    setShowMonthPicker(false);
  };

  const getYearRange = () => {
    const currentYear = new Date().getFullYear();
    const yearsPerPage = 12;
    const startYear = currentYear + yearPage * yearsPerPage;
    const years = [];

    for (let year = startYear; year < startYear + yearsPerPage; year++) {
      years.push(year);
    }
    return years;
  };

  const getTotalPages = () => {
    const totalYears = 50; // Show 50 years total
    const yearsPerPage = 12;
    return Math.ceil(totalYears / yearsPerPage);
  };

  const getCurrentPageRange = () => {
    const years = getYearRange();
    return {
      start: years[0],
      end: years[years.length - 1],
    };
  };

  const scrollToCurrentYear = () => {
    // Reset to first page (which contains current year)
    setYearPage(0);
  };

  const navigateYearDropdown = (direction) => {
    const newPage = yearPage + direction;
    const totalPages = getTotalPages();

    if (newPage >= 0 && newPage < totalPages) {
      setYearPage(newPage);
    }
  };

  const goToYearPage = (targetYear) => {
    const currentYear = new Date().getFullYear();
    const yearsPerPage = 12;
    const pageNumber = Math.floor((targetYear - currentYear) / yearsPerPage);
    setYearPage(Math.max(0, pageNumber));
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const firstDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const isDateInFuture = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date > today;
  };

  const isSelectedDate = (date) => {
    if (!dateData.day || !dateData.month || !dateData.year) return false;
    return (
      date.getDate() === parseInt(dateData.day) &&
      date.getMonth() === parseInt(dateData.month) - 1 &&
      date.getFullYear() === parseInt(dateData.year)
    );
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const inputClassName = `
    flex-1 px-3 py-2 rounded-lg border text-center
    transition-all duration-500 ease-in-out
    focus:outline-none focus:ring-2 focus:ring-blue-500
    ${
      isDark
        ? "bg-gray-800 border-gray-600 text-white placeholder-gray-400"
        : "bg-white border-gray-300 text-gray-800 placeholder-gray-500"
    }
    ${
      !isValid && dateData.day && dateData.month && dateData.year
        ? "border-red-500 ring-1 ring-red-500"
        : ""
    }
  `;

  return (
    <div className="relative">
      <div className="flex items-end space-x-3">
        {/* Day Input */}
        <div className="flex flex-col w-16">
          <label
            className={`
            text-sm font-medium mb-1 text-center
            transition-all duration-700 ease-in-out
            ${isDark ? "text-gray-300" : "text-gray-600"}
          `}
          >
            Day
          </label>
          <input
            type="text"
            value={dateData.day}
            onChange={handleDayChange}
            placeholder="DD"
            maxLength="2"
            className={inputClassName}
          />
        </div>

        {/* Separator */}
        <div
          className={`
          text-2xl font-bold pb-2 flex-shrink-0
          transition-all duration-700 ease-in-out
          ${isDark ? "text-gray-400" : "text-gray-500"}
        `}
        >
          /
        </div>

        {/* Month Input */}
        <div className="flex flex-col w-24">
          <label
            className={`
            text-sm font-medium mb-1 text-center
            transition-all duration-700 ease-in-out
            ${isDark ? "text-gray-300" : "text-gray-600"}
          `}
          >
            Month
          </label>
          <input
            ref={monthRef}
            type="text"
            value={dateData.month}
            onChange={handleMonthChange}
            placeholder="MM"
            maxLength="2"
            className={inputClassName}
          />
        </div>

        {/* Separator */}
        <div
          className={`
          text-2xl font-bold pb-2 flex-shrink-0
          transition-all duration-700 ease-in-out
          ${isDark ? "text-gray-400" : "text-gray-500"}
        `}
        >
          /
        </div>

        {/* Year Input */}
        <div className="flex flex-col w-36">
          <label
            className={`
            text-sm font-medium mb-1 text-center
            transition-all duration-700 ease-in-out
            ${isDark ? "text-gray-300" : "text-gray-600"}
          `}
          >
            Year
          </label>
          <input
            ref={yearRef}
            type="text"
            value={dateData.year}
            onChange={handleYearChange}
            placeholder="YYYY"
            maxLength="4"
            className={inputClassName}
          />
        </div>

        {/* Calendar Button */}
        <div className="flex flex-col">
          <label className="text-sm font-medium mb-1 opacity-0">Cal</label>
          <button
            type="button"
            onClick={toggleCalendar}
            className={`
              px-3 py-2 rounded-lg border transition-all duration-300 ease-in-out
              hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500
              ${
                isDark
                  ? "bg-gray-800 border-gray-600 text-gray-300 hover:bg-gray-700"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
              }
            `}
          >
            <Calendar size={20} />
          </button>
        </div>

        {/* Invalid Date Warning */}
        {!isValid && dateData.day && dateData.month && dateData.year && (
          <div
            className={`
            text-sm font-medium px-2 py-1 rounded flex-shrink-0
            ${isDark ? "text-red-400 bg-red-900/20" : "text-red-600 bg-red-100"}
          `}
          >
            Invalid date
          </div>
        )}
      </div>

      {/* Calendar Popup */}
      {showCalendar && (
        <div
          ref={calendarRef}
          className={`
            absolute top-full mt-2 left-0 z-50 p-3 rounded-xl shadow-2xl border
            transition-all duration-300 ease-in-out transform
            ${
              isDark
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }
          `}
        >
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1">
              <button
                onClick={() => navigateYear(-1)}
                className={`
                  p-1.5 rounded-md transition-colors duration-200
                  ${
                    isDark
                      ? "hover:bg-gray-700 text-gray-400"
                      : "hover:bg-gray-100 text-gray-600"
                  }
                `}
                title="Previous Year"
              >
                <div className="flex items-center">
                  <ChevronLeft size={10} />
                  <ChevronLeft size={10} className="-ml-1.5" />
                </div>
              </button>
              <button
                onClick={() => navigateMonth(-1)}
                className={`
                  p-2 rounded-lg transition-colors duration-200
                  ${
                    isDark
                      ? "hover:bg-gray-700 text-gray-300"
                      : "hover:bg-gray-100 text-gray-700"
                  }
                `}
                title="Previous Month"
              >
                <ChevronLeft size={16} />
              </button>
            </div>

            <div className="flex flex-col items-center relative">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setShowMonthPicker(!showMonthPicker);
                    setShowYearPicker(false);
                  }}
                  className={`
                    font-semibold text-lg px-2 py-1 rounded transition-colors duration-200
                    ${
                      isDark
                        ? "text-white hover:bg-gray-700"
                        : "text-gray-900 hover:bg-gray-100"
                    }
                  `}
                  title="Click to select month"
                >
                  {monthNames[calendarDate.getMonth()]}
                </button>
                <button
                  onClick={() => {
                    setShowYearPicker(!showYearPicker);
                    setShowMonthPicker(false);
                  }}
                  className={`
                    font-semibold text-lg px-2 py-1 rounded transition-colors duration-200
                    ${
                      isDark
                        ? "text-white hover:bg-gray-700"
                        : "text-gray-900 hover:bg-gray-100"
                    }
                  `}
                  title="Click to select year"
                >
                  {calendarDate.getFullYear()}
                </button>
              </div>

              {/* Month Picker Dropdown */}
              {showMonthPicker && (
                <div
                  className={`
                  absolute top-full mt-2 z-50 rounded-lg shadow-lg border w-56 max-h-32
                  ${
                    isDark
                      ? "bg-gray-800 border-gray-600"
                      : "bg-white border-gray-200"
                  }
                  left-1/2 transform -translate-x-1/2
                `}
                >
                  <div className="grid grid-cols-3 gap-1 p-1.5">
                    {monthNames.map((month, index) => (
                      <button
                        key={month}
                        onClick={() => selectMonth(index)}
                        className={`
                          px-1.5 py-1.5 text-xs rounded transition-colors duration-200 font-medium
                          ${
                            calendarDate.getMonth() === index
                              ? isDark
                                ? "bg-blue-600 text-white"
                                : "bg-blue-500 text-white"
                              : isDark
                              ? "hover:bg-gray-700 text-gray-300"
                              : "hover:bg-gray-100 text-gray-700"
                          }
                        `}
                      >
                        {month.slice(0, 3)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Year Picker Dropdown */}
              {showYearPicker && (
                <div
                  className={`
                  absolute top-full mt-2 z-50 rounded-xl shadow-2xl border w-64 max-h-64
                  ${
                    isDark
                      ? "bg-gray-800 border-gray-600"
                      : "bg-white border-gray-200"
                  }
                  left-1/2 transform -translate-x-1/2
                `}
                >
                  {/* Year Picker Header */}
                  <div
                    className={`
                    flex items-center justify-between p-1.5 border-b
                    ${isDark ? "border-gray-600" : "border-gray-200"}
                  `}
                  >
                    <button
                      onClick={() => navigateYearDropdown(-1)}
                      disabled={yearPage === 0}
                      className={`
                        p-1 rounded-lg transition-colors duration-200 flex items-center gap-1
                        ${
                          yearPage === 0
                            ? isDark
                              ? "text-gray-600"
                              : "text-gray-400"
                            : isDark
                            ? "hover:bg-gray-700 text-gray-300"
                            : "hover:bg-gray-100 text-gray-600"
                        }
                      `}
                      title="Previous 12 Years"
                    >
                      <ChevronLeft size={10} />
                      <ChevronLeft size={10} className="-ml-0.5" />
                      <span className="text-xs font-medium">12y</span>
                    </button>

                    <div className="text-center">
                      <div
                        className={`
                        text-xs font-semibold
                        ${isDark ? "text-white" : "text-gray-900"}
                      `}
                      >
                        Select Year
                      </div>
                      <div
                        className={`
                        text-xs mt-0.5
                        ${isDark ? "text-gray-400" : "text-gray-500"}
                      `}
                      >
                        {getCurrentPageRange().start} -{" "}
                        {getCurrentPageRange().end}
                      </div>
                    </div>

                    <button
                      onClick={() => navigateYearDropdown(1)}
                      disabled={yearPage >= getTotalPages() - 1}
                      className={`
                        p-1 rounded-lg transition-colors duration-200 flex items-center gap-1
                        ${
                          yearPage >= getTotalPages() - 1
                            ? isDark
                              ? "text-gray-600"
                              : "text-gray-400"
                            : isDark
                            ? "hover:bg-gray-700 text-gray-300"
                            : "hover:bg-gray-100 text-gray-600"
                        }
                      `}
                      title="Next 12 Years"
                    >
                      <span className="text-xs font-medium">12y</span>
                      <ChevronRight size={10} />
                      <ChevronRight size={10} className="-ml-0.5" />
                    </button>
                  </div>

                  {/* Current Year Quick Access */}
                  <div className="p-1.5 border-b border-gray-200 dark:border-gray-600">
                    <button
                      onClick={scrollToCurrentYear}
                      className={`
                        w-full px-2 py-1 text-xs rounded-lg transition-colors duration-200 font-medium
                        ${
                          isDark
                            ? "bg-blue-600/20 text-blue-400 hover:bg-blue-600/30"
                            : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                        }
                      `}
                    >
                      Jump to {new Date().getFullYear()}
                    </button>
                  </div>

                  {/* Years Grid */}
                  <div className="p-1.5">
                    <div className="grid grid-cols-4 gap-1">
                      {getYearRange().map((year) => {
                        const isCurrentYear = year === new Date().getFullYear();
                        const isSelectedYear =
                          year === calendarDate.getFullYear();

                        return (
                          <button
                            key={year}
                            onClick={() => selectYear(year)}
                            className={`
                              px-1 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 relative
                              ${
                                isSelectedYear
                                  ? isDark
                                    ? "bg-blue-600 text-white shadow-lg"
                                    : "bg-blue-500 text-white shadow-lg"
                                  : isCurrentYear
                                  ? isDark
                                    ? "bg-yellow-600/20 text-yellow-400 border border-yellow-600/40"
                                    : "bg-yellow-50 text-yellow-700 border border-yellow-300"
                                  : isDark
                                  ? "hover:bg-gray-700 text-gray-300 hover:scale-105"
                                  : "hover:bg-gray-100 text-gray-700 hover:scale-105"
                              }
                            `}
                          >
                            {year}
                            {isCurrentYear && !isSelectedYear && (
                              <div
                                className={`
                                absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full
                                ${isDark ? "bg-yellow-400" : "bg-yellow-500"}
                              `}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pagination Footer */}
                  <div
                    className={`
                    flex items-center justify-between p-1 text-xs border-t
                    ${
                      isDark
                        ? "border-gray-600 text-gray-400"
                        : "border-gray-200 text-gray-500"
                    }
                  `}
                  >
                    <div>
                      Page {yearPage + 1} of {getTotalPages()}
                    </div>
                    <div className="flex gap-1">
                      {Array.from({ length: getTotalPages() }, (_, i) => (
                        <button
                          key={i}
                          onClick={() => setYearPage(i)}
                          className={`
                            w-1.5 h-1.5 rounded-full transition-colors duration-200
                            ${
                              i === yearPage
                                ? isDark
                                  ? "bg-blue-400"
                                  : "bg-blue-500"
                                : isDark
                                ? "bg-gray-600 hover:bg-gray-500"
                                : "bg-gray-300 hover:bg-gray-400"
                            }
                          `}
                          title={`Go to page ${i + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={goToToday}
                className={`
                  text-xs mt-1 px-2 py-1 rounded transition-colors duration-200
                  ${
                    isDark
                      ? "text-blue-400 hover:bg-gray-700"
                      : "text-blue-600 hover:bg-gray-100"
                  }
                `}
                title="Go to Today"
              >
                Today
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => navigateMonth(1)}
                className={`
                  p-2 rounded-lg transition-colors duration-200
                  ${
                    isDark
                      ? "hover:bg-gray-700 text-gray-300"
                      : "hover:bg-gray-100 text-gray-700"
                  }
                `}
                title="Next Month"
              >
                <ChevronRight size={16} />
              </button>
              <button
                onClick={() => navigateYear(1)}
                className={`
                  p-1.5 rounded-md transition-colors duration-200
                  ${
                    isDark
                      ? "hover:bg-gray-700 text-gray-400"
                      : "hover:bg-gray-100 text-gray-600"
                  }
                `}
                title="Next Year"
              >
                <div className="flex items-center">
                  <ChevronRight size={10} />
                  <ChevronRight size={10} className="-ml-1.5" />
                </div>
              </button>
            </div>
          </div>

          {/* Day Names Header */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {dayNames.map((day) => (
              <div
                key={day}
                className={`
                  text-center text-xs font-medium py-1.5
                  ${isDark ? "text-gray-400" : "text-gray-600"}
                `}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1">
            {getDaysInMonth(calendarDate).map((date, index) => {
              if (!date) {
                return <div key={index} className="p-1.5"></div>;
              }

              const isFuture = isDateInFuture(date);
              const isSelected = isSelectedDate(date);
              const isToday = date.toDateString() === new Date().toDateString();

              return (
                <button
                  key={index}
                  onClick={() => isFuture && handleCalendarDateSelect(date)}
                  disabled={!isFuture}
                  className={`
                    p-1.5 text-sm rounded-lg transition-all duration-200
                    ${
                      isFuture
                        ? "cursor-pointer hover:scale-105"
                        : "cursor-not-allowed opacity-40"
                    }
                    ${
                      isSelected
                        ? isDark
                          ? "bg-blue-600 text-white"
                          : "bg-blue-500 text-white"
                        : isFuture
                        ? isDark
                          ? "hover:bg-gray-700 text-gray-300"
                          : "hover:bg-gray-100 text-gray-700"
                        : isDark
                        ? "text-gray-600"
                        : "text-gray-400"
                    }
                    ${
                      isToday && !isSelected
                        ? isDark
                          ? "ring-1 ring-blue-400"
                          : "ring-1 ring-blue-500"
                        : ""
                    }
                  `}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default DateInput;
