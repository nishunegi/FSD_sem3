function openQuiz(event) {
    event.preventDefault();
    window.location.href = "quiz1.html";
}
let selected = "";
let answerShown = false;

function selectOption(option) {

    if (answerShown == true) {
        return;
    }

    selected = option;

    document.getElementById("a").classList.remove("selected");
    document.getElementById("b").classList.remove("selected");
    document.getElementById("c").classList.remove("selected");

    document.getElementById(option).classList.add("selected");
}

function checkAnswer(correctAnswer, nextPage) {

    if (selected == "") {
        alert("Please select an answer");
        return;
    }

    if (answerShown == false) {

        if (selected == correctAnswer) {
            document.getElementById(selected).classList.add("correct");
        }

        else {
            document.getElementById(selected).classList.add("wrong");
            document.getElementById(correctAnswer).classList.add("correct");
        }

        answerShown = true;
    }

    else {
        window.location.href = nextPage;
    }
}