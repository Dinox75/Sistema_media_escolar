const form = document.getElementById("gradeForm");

const studentNameInput = document.getElementById("studentName");
const subjectNameInput = document.getElementById("subjectName");

const gradeInputs = [
    document.getElementById("grade1"),
    document.getElementById("grade2"),
    document.getElementById("grade3"),
    document.getElementById("grade4")
];

const clearBtn = document.getElementById("clearBtn");

const subjectList = document.getElementById("subjectList");
const emptyState = document.getElementById("emptyState");

const totalSubjects = document.getElementById("totalSubjects");
const generalAverage = document.getElementById("generalAverage");
const finalStatus = document.getElementById("finalStatus");
const resultMessage = document.getElementById("resultMessage");
const resultEmoji = document.getElementById("resultEmoji");
const progressFill = document.getElementById("progressFill");
const progressValue = document.getElementById("progressValue");
const bestSubject = document.getElementById("bestSubject");
const weakSubject = document.getElementById("weakSubject");
const resultPanel = document.getElementById("resultPanel");
const toast = document.getElementById("toast");

let subjects = [];

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const studentName = studentNameInput.value.trim();
    const subjectName = subjectNameInput.value.trim();

    const grades = gradeInputs.map(function(input) {
        return Number(input.value.replace(",", "."));
    });

    if (studentName === "") {
        showToast("Digite o nome do aluno.");
        studentNameInput.focus();
        return;
    }

    if (subjectName === "") {
        showToast("Digite o nome da matéria.");
        subjectNameInput.focus();
        return;
    }

    if (subjectAlreadyExists(subjectName)) {
        showToast("Essa matéria já foi cadastrada.");
        subjectNameInput.focus();
        return;
    }

    if (!gradesAreValid(grades)) {
        showToast("Digite notas válidas entre 0 e 10.");
        return;
    }

    const average = calculateAverage(grades);
    const status = getStatus(average);

    const subject = {
        id: Date.now(),
        name: formatName(subjectName),
        grades: grades,
        average: average,
        status: status
    };

    subjects.push(subject);

    renderSubjects();
    updateSummary();

    clearSubjectFields();

    showToast("Matéria adicionada ao boletim.");

    if (status.type === "approved") {
        createConfetti();
    }
});

clearBtn.addEventListener("click", function() {
    subjects = [];

    studentNameInput.value = "";
    clearSubjectFields();

    renderSubjects();
    updateSummary();

    showToast("Boletim limpo com sucesso.");
});

gradeInputs.forEach(function(input) {
    input.addEventListener("input", function() {
        updateGradeVisual(input);
    });
});

function calculateAverage(grades) {
    const total = grades.reduce(function(sum, grade) {
        return sum + grade;
    }, 0);

    return total / grades.length;
}

function gradesAreValid(grades) {
    return grades.every(function(grade) {
        return !isNaN(grade) && grade >= 0 && grade <= 10;
    });
}

function getStatus(average) {
    if (average >= 7) {
        return {
            type: "approved",
            label: "Aprovado",
            icon: "✅",
            message: "Missão concluída! O aluno passou de fase."
        };
    }

    if (average >= 5) {
        return {
            type: "recovery",
            label: "Recuperação",
            icon: "⚠️",
            message: "Quase lá! O aluno precisa reforçar os estudos."
        };
    }

    return {
        type: "failed",
        label: "Reprovado",
        icon: "❌",
        message: "Missão não concluída. É hora de revisar o conteúdo."
    };
}

function renderSubjects() {
    subjectList.innerHTML = "";

    if (subjects.length === 0) {
        emptyState.style.display = "block";
        return;
    }

    emptyState.style.display = "none";

    subjects.forEach(function(subject) {
        const card = document.createElement("article");
        card.classList.add("subject-card", subject.status.type);

        card.innerHTML = `
            <div class="subject-top">
                <h3>📘 ${subject.name}</h3>
                <button onclick="removeSubject(${subject.id})">Remover</button>
            </div>

            <p class="grades-line">
                Notas: ${formatGrades(subject.grades)}
            </p>

            <div class="subject-footer">
                <span class="average-pill">Média ${subject.average.toFixed(1)}</span>
                <span class="status-pill ${subject.status.type}">
                    ${subject.status.icon} ${subject.status.label}
                </span>
            </div>
        `;

        subjectList.appendChild(card);
    });
}

function updateSummary() {
    totalSubjects.textContent = subjects.length;

    if (subjects.length === 0) {
        generalAverage.textContent = "0.0";
        progressFill.style.width = "0%";
        progressValue.textContent = "0%";
        finalStatus.textContent = "Aguardando notas";
        resultMessage.textContent = "Adicione matérias para gerar o boletim.";
        resultEmoji.textContent = "🎯";
        bestSubject.textContent = "-";
        weakSubject.textContent = "-";
        resultPanel.style.borderColor = "rgba(255, 255, 255, 0.14)";
        return;
    }

    const averages = subjects.map(function(subject) {
        return subject.average;
    });

    const total = averages.reduce(function(sum, average) {
        return sum + average;
    }, 0);

    const finalAverage = total / subjects.length;
    const finalResult = getStatus(finalAverage);

    const progressPercent = Math.round(finalAverage * 10);

    generalAverage.textContent = finalAverage.toFixed(1);
    progressFill.style.width = `${progressPercent}%`;
    progressValue.textContent = `${progressPercent}%`;

    finalStatus.textContent = finalResult.label;
    resultMessage.textContent = buildFinalMessage(finalResult, finalAverage);
    resultEmoji.textContent = finalResult.icon;

    const best = getBestSubject();
    const weak = getWeakSubject();

    bestSubject.textContent = best.name;
    weakSubject.textContent = weak.name;

    updateResultPanelBorder(finalResult.type);

    if (finalResult.type === "approved") {
        createConfetti();
    }
}

function buildFinalMessage(finalResult, finalAverage) {
    const studentName = studentNameInput.value.trim();

    if (studentName === "") {
        return finalResult.message;
    }

    return `${studentName}: ${finalResult.message} Média final ${finalAverage.toFixed(1)}.`;
}

function updateResultPanelBorder(type) {
    if (type === "approved") {
        resultPanel.style.borderColor = "rgba(34, 197, 94, 0.65)";
        return;
    }

    if (type === "recovery") {
        resultPanel.style.borderColor = "rgba(234, 179, 8, 0.65)";
        return;
    }

    resultPanel.style.borderColor = "rgba(239, 68, 68, 0.65)";
}

function getBestSubject() {
    return subjects.reduce(function(best, current) {
        if (current.average > best.average) {
            return current;
        }

        return best;
    });
}

function getWeakSubject() {
    return subjects.reduce(function(weak, current) {
        if (current.average < weak.average) {
            return current;
        }

        return weak;
    });
}

function removeSubject(id) {
    subjects = subjects.filter(function(subject) {
        return subject.id !== id;
    });

    renderSubjects();
    updateSummary();
    showToast("Matéria removida.");
}

function subjectAlreadyExists(subjectName) {
    return subjects.some(function(subject) {
        return subject.name.toLowerCase() === subjectName.toLowerCase();
    });
}

function clearSubjectFields() {
    subjectNameInput.value = "";

    gradeInputs.forEach(function(input) {
        input.value = "";
        input.classList.remove("grade-good", "grade-warning", "grade-danger");
    });

    subjectNameInput.focus();
}

function updateGradeVisual(input) {
    const grade = Number(input.value);

    input.classList.remove("grade-good", "grade-warning", "grade-danger");

    if (input.value === "" || isNaN(grade)) {
        return;
    }

    if (grade >= 7 && grade <= 10) {
        input.classList.add("grade-good");
        return;
    }

    if (grade >= 5 && grade < 7) {
        input.classList.add("grade-warning");
        return;
    }

    if (grade >= 0 && grade < 5) {
        input.classList.add("grade-danger");
    }
}

function formatGrades(grades) {
    return grades.map(function(grade) {
        return grade.toFixed(1);
    }).join(" | ");
}

function formatName(name) {
    return name
        .toLowerCase()
        .split(" ")
        .filter(function(word) {
            return word.trim() !== "";
        })
        .map(function(word) {
            return word.charAt(0).toUpperCase() + word.slice(1);
        })
        .join(" ");
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(function() {
        toast.classList.remove("show");
    }, 2600);
}

function createConfetti() {
    const colors = ["#22c55e", "#38bdf8", "#a855f7", "#eab308", "#ffffff"];

    for (let i = 0; i < 28; i++) {
        const confetti = document.createElement("div");
        confetti.classList.add("confetti");

        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = `${Math.random() * 0.5}s`;

        document.body.appendChild(confetti);

        setTimeout(function() {
            confetti.remove();
        }, 2800);
    }
}
const feedbackForm = document.getElementById("feedbackForm");
const feedbackName = document.getElementById("feedbackName");
const feedbackType = document.getElementById("feedbackType");
const feedbackMessage = document.getElementById("feedbackMessage");
const feedbackList = document.getElementById("feedbackList");

const demoFeedbacks = [
    {
        id: 1,
        name: "Mariana Costa",
        type: "Elogio",
        message: "A interface ficou muito intuitiva. A separação por cards ajuda bastante a entender as médias de cada matéria.",
        demo: true
    },
    {
        id: 2,
        name: "Rafael Mendes",
        type: "Sugestão",
        message: "Seria interessante adicionar um histórico de alunos calculados para comparar resultados depois.",
        demo: true
    },
    {
        id: 3,
        name: "Camila Rocha",
        type: "Melhoria",
        message: "A barra de progresso deixou o resultado mais visual. Uma próxima melhoria poderia ser adicionar gráficos por matéria.",
        demo: true
    },
    {
        id: 4,
        name: "Lucas Ferreira",
        type: "Crítica construtiva",
        message: "O sistema está bem organizado, mas poderia permitir escolher a quantidade de notas por matéria.",
        demo: true
    }
];

let feedbacks = loadFeedbacks();

renderFeedbacks();

feedbackForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = feedbackName.value.trim();
    const type = feedbackType.value;
    const message = feedbackMessage.value.trim();

    if (name === "") {
        showToast("Digite seu nome para enviar o feedback.");
        feedbackName.focus();
        return;
    }

    if (message === "") {
        showToast("Escreva um comentário antes de enviar.");
        feedbackMessage.focus();
        return;
    }

    const newFeedback = {
        id: Date.now(),
        name: formatName(name),
        type: type,
        message: message,
        demo: false
    };

    feedbacks.unshift(newFeedback);

    saveFeedbacks();
    renderFeedbacks();

    feedbackName.value = "";
    feedbackMessage.value = "";
    feedbackType.value = "Elogio";

    showToast("Feedback adicionado na demo.");
});

function loadFeedbacks() {
    const savedFeedbacks = localStorage.getItem("schoolGradeFeedbacks");

    if (savedFeedbacks) {
        return JSON.parse(savedFeedbacks);
    }

    return demoFeedbacks;
}

function saveFeedbacks() {
    localStorage.setItem("schoolGradeFeedbacks", JSON.stringify(feedbacks));
}

function renderFeedbacks() {
    feedbackList.innerHTML = "";

    feedbacks.forEach(function(feedback) {
        const item = document.createElement("article");
        item.classList.add("feedback-item");

        const demoBadge = feedback.demo
            ? `<span class="demo-badge">Comentário demonstrativo</span>`
            : `<span class="demo-badge">Comentário local</span>`;

        const removeButton = feedback.demo
            ? ""
            : `
                <div class="feedback-actions">
                    <button onclick="removeFeedback(${feedback.id})">Remover</button>
                </div>
            `;

        item.innerHTML = `
            <div class="feedback-top">
                <div class="feedback-user">
                    <strong>${feedback.name}</strong>
                    <span>Feedback sobre o projeto</span>
                </div>

                <div class="feedback-badges">
                    <span class="feedback-type">${feedback.type}</span>
                    ${demoBadge}
                </div>
            </div>

            <p class="feedback-message">
                ${feedback.message}
            </p>

            ${removeButton}
        `;

        feedbackList.appendChild(item);
    });
}

function removeFeedback(id) {
    feedbacks = feedbacks.filter(function(feedback) {
        return feedback.id !== id;
    });

    saveFeedbacks();
    renderFeedbacks();

    showToast("Feedback removido.");
}