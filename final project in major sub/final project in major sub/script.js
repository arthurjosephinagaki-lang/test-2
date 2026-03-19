document.addEventListener("DOMContentLoaded", () => {

    const ADMIN_LRN = "admin";
    const ADMIN_PASS = "1234";

    // ======================
    // 1. SIGNUP
    // ======================
    const signupForm = document.getElementById("signupForm");
    if (signupForm) {
        signupForm.addEventListener("submit", e => {
            e.preventDefault();
            const lrn = document.getElementById("signupLRN").value;
            const password = document.getElementById("signupPassword").value;
            let users = JSON.parse(localStorage.getItem("users")) || [];

            if (users.find(u => u.lrn === lrn)) {
                alert("User already exists!");
                return;
            }

            users.push({ lrn, password });
            localStorage.setItem("users", JSON.stringify(users));
            alert("Account created!");
            window.location.href = "login.html";
        });
    }

    // ======================
    // 2. LOGIN
    // ======================
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const lrn = document.getElementById("loginLRN").value.trim();
            const password = document.getElementById("loginPassword").value.trim();

            if (lrn === ADMIN_LRN && password === ADMIN_PASS) {
                localStorage.setItem("isAdmin", "true");
                alert("Admin login success!");
                window.location.href = "dashboard.html";
                return;
            }

            let users = JSON.parse(localStorage.getItem("users")) || [];
            const user = users.find(u => u.lrn === lrn && u.password === password);

            if (user) {
                localStorage.setItem("isUser", "true");
                alert("Login successful!");
                window.location.href = "Studentsdashboard.html";
            } else {
                alert("Invalid login!");
            }
        });
    }

    // ======================
    // 3. ENROLLMENT SUBMISSION (Now includes default Status)
    // ======================
    const enrollForm = document.getElementById("enrollForm");
    if (enrollForm) {
        enrollForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const studentData = {
                name: document.getElementById("name").value,
                lrn: document.getElementById("lrn").value,
                grade: document.getElementById("grade").value,
                strand: document.getElementById("strand").value,
                city: document.getElementById("city").value,
                status: "Pending" // Automatically sets new students to Pending
            };

            let students = JSON.parse(localStorage.getItem("students")) || [];
            students.push(studentData);
            localStorage.setItem("students", JSON.stringify(students));

            alert("Enrollment submitted successfully!");
            enrollForm.reset();
            window.location.href = "index.html";
        });
    }

    // ======================
    // 4. ADMIN DASHBOARD (Alphabetical, All Strands, & Status)
    // ======================
    const table = document.getElementById("table");
    if (table) {
        if (localStorage.getItem("isAdmin") !== "true") {
            window.location.href = "login.html";
            return;
        }

        let students = JSON.parse(localStorage.getItem("students")) || [];

        // SORT ALPHABETICALLY BY NAME
        students.sort((a, b) => a.name.localeCompare(b.name));

        let counts = {
            "ICT": 0,
            "STEM": 0,
            "ABM": 0,
            "HUMSS": 0,
            "GAS": 0,
            "TVL - HE": 0,
            "TVL - ICT": 0,
            "TVL - INDUSTRIAL ARTS": 0
        };

        const lists = {
            "ICT": document.getElementById("ictList"),
            "STEM": document.getElementById("stemList"),
            "ABM": document.getElementById("abmList"),
            "HUMSS": document.getElementById("humssList"),
            "GAS": document.getElementById("gasList"),
            "TVL - HE": document.getElementById("tvlheList"),
            "TVL - ICT": document.getElementById("tvlictList"),
            "TVL - INDUSTRIAL ARTS": document.getElementById("tvliaList")
        };

        Object.values(lists).forEach(list => { if (list) list.innerHTML = ""; });

        students.forEach((s) => {
            let row = table.insertRow();
            row.insertCell(0).innerText = s.name;
            row.insertCell(1).innerText = s.lrn;
            row.insertCell(2).innerText = s.grade;
            row.insertCell(3).innerText = s.strand;

            // --- STATUS DROPDOWN ---
            let statusCell = row.insertCell(4);
            let statusSelect = document.createElement("select");
            ["Pending", "Accepted", "Rejected"].forEach(opt => {
                let el = document.createElement("option");
                el.value = el.textContent = opt;
                if ((s.status || "Pending") === opt) el.selected = true;
                statusSelect.appendChild(el);
            });

            statusSelect.onchange = () => {
                let allStudents = JSON.parse(localStorage.getItem("students"));
                // Find student by LRN to update status correctly after sorting
                let target = allStudents.find(stud => stud.lrn === s.lrn);
                if (target) {
                    target.status = statusSelect.value;
                    localStorage.setItem("students", JSON.stringify(allStudents));
                    alert(`Status for ${s.name} updated to ${statusSelect.value}`);
                }
            };
            statusCell.appendChild(statusSelect);

            // DELETE BUTTON
            let actionCell = row.insertCell(5);
            let btn = document.createElement("button");
            btn.textContent = "Delete";
            btn.onclick = () => {
                let allStudents = JSON.parse(localStorage.getItem("students"));
                let filtered = allStudents.filter(stud => stud.lrn !== s.lrn);
                localStorage.setItem("students", JSON.stringify(filtered));
                location.reload();
            };
            actionCell.appendChild(btn);

            // STRAND LISTS & COUNTS
            const strandKey = s.strand.trim().toUpperCase();
            if (counts.hasOwnProperty(strandKey)) {
                counts[strandKey]++;
                if (lists[strandKey]) {
                    let li = document.createElement("li");
                    li.textContent = s.name;
                    lists[strandKey].appendChild(li);
                }
            }
        });

        // UPDATE COUNTERS IN UI
        if (document.getElementById("ictCount")) document.getElementById("ictCount").innerText = counts["ICT"];
        if (document.getElementById("stemCount")) document.getElementById("stemCount").innerText = counts["STEM"];
        if (document.getElementById("abmCount")) document.getElementById("abmCount").innerText = counts["ABM"];
        if (document.getElementById("humssCount")) document.getElementById("humssCount").innerText = counts["HUMSS"];
        if (document.getElementById("gasCount")) document.getElementById("gasCount").innerText = counts["GAS"];
        if (document.getElementById("tvlheCount")) document.getElementById("tvlheCount").innerText = counts["TVL - HE"];
        if (document.getElementById("tvlictCount")) document.getElementById("tvlictCount").innerText = counts["TVL - ICT"];
        if (document.getElementById("tvliaCount")) document.getElementById("tvliaCount").innerText = counts["TVL - INDUSTRIAL ARTS"];

        if (document.getElementById("total")) document.getElementById("total").innerText = students.length;
    }

    // ======================
    // 5. LOGOUT
    // ======================
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.removeItem("isAdmin");
            localStorage.removeItem("isUser");
            window.location.href = "login.html";
        });
    }
});