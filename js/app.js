document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("studyForm");
    const subjectInput = document.getElementById("subject");
    const hoursInput = document.getElementById("hours");
    const dateInput = document.getElementById("date");

    const tableBody = document.querySelector("#studyTable tbody");

    const totalHoursCard = document.getElementById("totalHours");
    const todayHoursCard = document.getElementById("todayHours");
    const subjectsCard = document.getElementById("subjectsCount");
    const streakCard = document.getElementById("streakCount");

    const progressBar = document.getElementById("progressBar");
    const goalText = document.getElementById("goalText");

    const DAILY_GOAL = 6;

    let chartInstance = null;

    let studyData =
        JSON.parse(localStorage.getItem("studyData")) || [];

    function saveData() {

        localStorage.setItem(
            "studyData",
            JSON.stringify(studyData)
        );

    }

    function updateDashboard() {

        let totalHours = 0;
        let todayHours = 0;

        const subjects = new Set();

        const today =
            new Date().toISOString().split("T")[0];

        studyData.forEach(item => {

            totalHours += Number(item.hours);

            subjects.add(item.subject);

            if (item.date === today) {

                todayHours += Number(item.hours);

            }

        });

        const dailyTotals = {};

        studyData.forEach(item => {

            if (!dailyTotals[item.date]) {

                dailyTotals[item.date] = 0;

            }

            dailyTotals[item.date] += Number(item.hours);

        });

        const sortedDates =
            Object.keys(dailyTotals)
            .sort()
            .reverse();

        let streak = 0;

        for (const date of sortedDates) {

            if (dailyTotals[date] >= DAILY_GOAL) {

                streak++;

            } else {

                break;

            }

        }

        totalHoursCard.textContent = totalHours;
        todayHoursCard.textContent = todayHours;
        subjectsCard.textContent = subjects.size;
        streakCard.textContent = `🔥 ${streak}`;

        let percentage =
            (todayHours / DAILY_GOAL) * 100;

        if (percentage > 100) {

            percentage = 100;

        }

        progressBar.style.width =
            percentage + "%";

        goalText.textContent =
            `${todayHours} / ${DAILY_GOAL} Hours`;

    }

    function renderTable() {

        tableBody.innerHTML = "";

        studyData.forEach((item, index) => {

            const row =
                document.createElement("tr");

            row.innerHTML = `
                <td>${item.date}</td>
                <td>${item.subject}</td>
                <td>${item.hours}</td>
                <td>
                    <button class="delete-btn"
                    onclick="deleteRecord(${index})">
                        🗑️ Delete
                    </button>
                </td>
            `;

            tableBody.appendChild(row);

        });

    }

    function renderChart() {

        const chartCanvas =
            document.getElementById("studyChart");

        if (!chartCanvas) return;

        const subjectTotals = {};

        studyData.forEach(item => {

            if (!subjectTotals[item.subject]) {

                subjectTotals[item.subject] = 0;

            }

            subjectTotals[item.subject] +=
                Number(item.hours);

        });

        const labels =
            Object.keys(subjectTotals);

        const data =
            Object.values(subjectTotals);

        const ctx =
            chartCanvas.getContext("2d");

        if (chartInstance) {

            chartInstance.destroy();

        }

        chartInstance = new Chart(ctx, {

            type: "bar",

            data: {

                labels: labels,

                datasets: [{

                    label: "Study Hours",

                    data: data,

                    borderRadius: 10

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                scales: {

                    y: {

                        beginAtZero: true

                    }

                }

            }

        });

    }

    window.deleteRecord = function(index) {

        studyData.splice(index, 1);

        saveData();

        renderTable();
        updateDashboard();
        renderChart();

    };

    form.addEventListener("submit", (e) => {

        e.preventDefault();

        const subject =
            subjectInput.value.trim();

        const hours =
            hoursInput.value.trim();

        const date =
            dateInput.value;

        if (
            !subject ||
            !hours ||
            !date
        ) {

            alert("Please fill all fields");

            return;

        }

        studyData.push({

            subject,
            hours,
            date

        });

        saveData();

        renderTable();
        updateDashboard();
        renderChart();

        form.reset();

    });

    renderTable();
    updateDashboard();
    renderChart();

});