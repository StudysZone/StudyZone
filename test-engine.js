(() => {
    const testNo = Number(document.body.dataset.test || 1);
    const test = window.STUDYZONE_TESTS?.[testNo - 1];
    const container = document.getElementById('questions');
    const answerKey = document.getElementById('answerKey');
    const resultBox = document.getElementById('resultBox');
    const submitBtn = document.getElementById('submitTest');
    const resetBtn = document.getElementById('resetTest');
    const downloadPaperBtn = document.getElementById('downloadPaper');
    const downloadKeyBtn = document.getElementById('downloadKey');
    const progress = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');

    if (!test || !container) {
        if (container) container.textContent = 'Test data could not be loaded. Check that test-data.js is in the same folder.';
        return;
    }

    let submitted = false;

    function updateProgress() {
        const picked = container.querySelectorAll('input[type="radio"]:checked').length;
        const pct = Math.round((picked / test.length) * 100);
        progress.style.width = pct + '%';
        progressText.textContent = `Attempted: ${picked} / ${test.length}`;
    }

    function render() {
        container.innerHTML = '';
        answerKey.innerHTML = '';
        answerKey.hidden = true;
        resultBox.hidden = true;
        submitted = false;
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Test';
        if (downloadKeyBtn) downloadKeyBtn.disabled = true;

        test.forEach((item, index) => {
            const card = document.createElement('section');
            card.className = 'question-card';

            const top = document.createElement('div');
            top.className = 'question-top';
            const number = document.createElement('span');
            number.className = 'question-number';
            number.textContent = `Question ${index + 1}`;
            const mark = document.createElement('span');
            mark.className = 'mark-pill';
            mark.textContent = '1 Mark';
            top.append(number, mark);

            const prompt = document.createElement('h3');
            prompt.className = 'question-prompt';
            prompt.textContent = item.question;

            const options = document.createElement('div');
            options.className = 'options-grid';
            item.options.forEach((option, optIndex) => {
                const label = document.createElement('label');
                label.className = 'option-label';
                const radio = document.createElement('input');
                radio.type = 'radio';
                radio.name = `q${index}`;
                radio.value = String(optIndex);
                radio.addEventListener('change', updateProgress);
                const letter = document.createElement('strong');
                letter.textContent = String.fromCharCode(65 + optIndex) + '. ';
                const text = document.createElement('span');
                text.textContent = option;
                label.append(radio, letter, text);
                options.appendChild(label);
            });

            card.append(top, prompt, options);
            container.appendChild(card);
        });
        updateProgress();
        window.scrollTo({top: 0, behavior: 'smooth'});
    }

    function submit() {
        if (submitted) return;
        submitted = true;
        let score = 0;
        let attempted = 0;
        answerKey.innerHTML = '';

        const title = document.createElement('h2');
        title.textContent = 'Answer Key & Solutions';
        answerKey.appendChild(title);

        test.forEach((item, index) => {
            const selected = container.querySelector(`input[name="q${index}"]:checked`);
            const selectedIndex = selected ? Number(selected.value) : -1;
            if (selectedIndex !== -1) attempted++;
            const isCorrect = selectedIndex === item.answer;
            if (isCorrect) score++;

            const block = document.createElement('article');
            block.className = 'key-item ' + (isCorrect ? 'key-correct' : 'key-wrong');
            const head = document.createElement('div');
            head.className = 'key-head';
            const qnum = document.createElement('strong');
            qnum.textContent = `Q${index + 1}`;
            const status = document.createElement('span');
            status.textContent = isCorrect ? 'Correct' : (selectedIndex === -1 ? 'Not attempted' : 'Incorrect');
            head.append(qnum, status);
            const correct = document.createElement('p');
            correct.innerHTML = '<b>Correct answer:</b> ' + String.fromCharCode(65 + item.answer) + '. ';
            const answerText = document.createElement('span');
            answerText.textContent = item.options[item.answer];
            correct.appendChild(answerText);
            const explanation = document.createElement('p');
            explanation.innerHTML = '<b>Explanation:</b> ';
            const expText = document.createElement('span');
            expText.textContent = item.explanation;
            explanation.appendChild(expText);
            block.append(head, correct, explanation);
            answerKey.appendChild(block);

            // Lock answers after submission and highlight the correct and selected choices.
            const card = container.children[index];
            card.querySelectorAll('input[type="radio"]').forEach((radio, optIndex) => {
                radio.disabled = true;
                const label = radio.closest('.option-label');
                if (optIndex === item.answer) label.classList.add('option-correct');
                if (optIndex === selectedIndex && !isCorrect) label.classList.add('option-wrong');
            });
        });

        const percent = Math.round((score / test.length) * 100);
        document.getElementById('scoreText').textContent = `${score} / ${test.length}`;
        document.getElementById('percentText').textContent = `${percent}% score · ${attempted} attempted · ${test.length - attempted} not attempted`;
        let message = 'Review the answer key and try the test again.';
        if (percent >= 90) message = 'Excellent work! Your chapter preparation is strong.';
        else if (percent >= 75) message = 'Very good work! Revise a few points and try again.';
        else if (percent >= 50) message = 'Good attempt. Review the explanations to strengthen your concepts.';
        document.getElementById('resultMessage').textContent = message;
        resultBox.hidden = false;
        answerKey.hidden = false;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Test Submitted';
        if (downloadKeyBtn) downloadKeyBtn.disabled = false;
        resultBox.scrollIntoView({behavior: 'smooth', block: 'start'});
    }

    function printAsPDF(mode) {
        if (mode === 'key' && !submitted) return;
        document.body.classList.remove('print-paper', 'print-key');
        document.body.classList.add(mode === 'key' ? 'print-key' : 'print-paper');
        window.print();
    }

    if (downloadPaperBtn) {
        downloadPaperBtn.addEventListener('click', () => printAsPDF('paper'));
    }
    if (downloadKeyBtn) {
        downloadKeyBtn.addEventListener('click', () => printAsPDF('key'));
    }
    window.addEventListener('afterprint', () => {
        document.body.classList.remove('print-paper', 'print-key');
    });

    submitBtn.addEventListener('click', submit);
    resetBtn.addEventListener('click', render);
    render();
})();
