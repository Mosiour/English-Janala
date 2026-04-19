const createElement = (arr) => {
    const htmlElements = arr.map(item => `<span class="btn">${item}</span>`);
    return (htmlElements.join(" "));
}

// function pronounceWord(word) {
//   const utterance = new SpeechSynthesisUtterance(word);
//   utterance.lang = "en-EN"; // English
//   window.speechSynthesis.speak(utterance);
// }

// function pronouncePronunciation(pronunciation) {
//   const utterance = new SpeechSynthesisUtterance(pronunciation);
//   utterance.lang = "bn-BD"; // Bangla
//   window.speechSynthesis.speak(utterance);
// }

function pronounceWord(word, pronunciation) {
  const synth = window.speechSynthesis;

  // Clear any previous speech (important)
  synth.cancel();

  const enUtterance = new SpeechSynthesisUtterance(word);
  enUtterance.lang = "en-US";

  const bnUtterance = new SpeechSynthesisUtterance(pronunciation);
  bnUtterance.lang = "bn-BD";

  // After English ends → speak Bengali
  enUtterance.onend = () => {
    synth.speak(bnUtterance);
  };

  // Start English first
  synth.speak(enUtterance);
}

const manageSpinner = (isLoading) => {
    if(isLoading == true){
        document.getElementById('spinner').classList.remove('hidden');
        document.getElementById('word-container').classList.add('hidden');
    } else {
        document.getElementById('spinner').classList.add('hidden');
        document.getElementById('word-container').classList.remove('hidden');
    }
}

const loadLevels = () => {
    const url = "https://openapi.programming-hero.com/api/levels/all";

    fetch(url)
        .then(response => response.json())
        .then(data => displayLevels(data.data))
}

const removeActiveClass = () => {
    const buttons = document.querySelectorAll('.lesson-btn');
    buttons.forEach(button => {
        button.classList.remove('active');
    });
};

const loadWords = (id) => {
    manageSpinner(true);
    const url = `https://openapi.programming-hero.com/api/level/${id}`;
    fetch(url)
        .then(response => response.json())
        .then(data => {
            removeActiveClass();
            const btn = document.getElementById(`lesson-btn-${id}`);
            btn.classList.add("active");
            displayWords(data.data)
        })
}

const loadWordDetail = async (id) => {
    const url = `https://openapi.programming-hero.com/api/word/${id}`;
    const res = await fetch(url);
    const data = await res.json();
    displayWordDetails(data.data);
};

const displayWordDetails = word => {
    console.log(word);
    const detailsBox = document.getElementById('details-container');
    detailsBox.innerHTML = `
        <div class="">
            <h2 class="text-2xl font-bold">
                ${word.word} (<i class="fa-solid fa-microphone-lines"></i> : ${word.pronunciation})
            </h2>
        </div>
        <div class="">
            <h2 class="font-bold">Meaning</h2>
            <p>${word.meaning}</p>
        </div>
        <div class="">
            <h2 class="font-bold">Example</h2>
            <p>${word.sentence}</p>
        </div>
        <div class="">
            <h2 class="font-bold">Synonym</h2>
            <div class="">${createElement(word.synonyms)}</div>
        </div>
    `;
    document.getElementById('word_modal').showModal();
};

const displayWords = words => {
    const wordContainer = document.getElementById('word-container');
    wordContainer.innerHTML = '';

    if(words.length === 0){
        wordContainer.innerHTML = `<div class="text-center col-span-full rounded-xl py-10 space-y-6">
        <img class="mx-auto" src="./assets/alert-error.png">
        <p class="text-xl font-medium text-gray-400">এই Lesson এ এখনো কোন Vocabulary যুক্ত করা হয়নি।</p>
        <h2 class="font-bold text-4xl">নেক্সট Lesson এ যান</h2>
    </div>`;
    manageSpinner(false);
        return;
    }
    words.forEach(word => {
        const wordDiv = document.createElement('div');
        wordDiv.innerHTML = `
        <div class="bg-white rounded-xl shadow-sm text-center py-10 px-5 space-y-4">
        <h2 class="font-bold text-2xl">${word.word ? word.word : "শব্দ পাওয়া যায়নি"}</h2>
        <p class="font-semibold">Meaning /Pronunciation</p>
        <div class="text-2xl font-medium font-bangla">"${word.meaning ? word.meaning : "অর্থ পাওয়া যায়নি"}/${word.pronunciation ? word.pronunciation : "উচ্চারণ পাওয়া যায়নি"}"</div>
        <div class="flex justify-between items-center">
        <button onclick="loadWordDetail(${word.id})" class="btn bg-[#1A91FF10] hover:bg-[#1A91FF80]"><i class="fa-solid fa-circle-info"></i></button>
        <button onclick="pronounceWord('${word.word}', '${word.pronunciation}')" class="btn bg-[#1A91FF10] hover:bg-[#1A91FF80]"><i class="fa-solid fa-volume-high"></i></button>
    </div>
    </div>
        `;
        wordContainer.appendChild(wordDiv);
    });
    manageSpinner(false);
}

const displayLevels = levels => {
    // 1. Get the container element where the levels will be displayed
const levelsContainer = document.getElementById('level-container');
levelsContainer.innerHTML = '';
    // 2. get into every levels
    levels.forEach(element => {
    // 3. create a div element for each level
    const btnDiv = document.createElement('div');
    btnDiv.innerHTML = `
        <button id="lesson-btn-${element.level_no}" onclick="loadWords(${element.level_no})" class="btn btn-outline btn-primary lesson-btn"><i class="fa-solid fa-book-open"></i>Lesson - ${element.level_no}</button>`;
        // 4. append the div element to the container element
    levelsContainer.appendChild(btnDiv);
});
}

loadLevels();

document.getElementById('btn-search').addEventListener('click', function() {
    removeActiveClass();
    const searchInput = document.getElementById('input-search');
    const searchValue = searchInput.value.trim().toLowerCase();
    console.log(searchValue);

    fetch("https://openapi.programming-hero.com/api/words/all")
        .then(response => response.json())
        .then(data => {
            const words = data.data;
            const filteredWords = words.filter(word => word.word.toLowerCase().includes(searchValue));
            displayWords(filteredWords);
        })
        .catch(error => {
            console.error('Error fetching words:', error);
        });  
}); 