const createElement = (arr) => {
    const htmlElements = arr.map(item => `<span class="btn">${item}</span>`);
    console.log(htmlElements.join(" "));
}

const synonym = ["Hi", "Hello", "Hey", "Greetings", "Salutations"];
createElement(synonym);