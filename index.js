class Tokenizer {
    constructor() {
        this.vocab = new Map();
        this.reverse = new Map();
        this.id = 0;
    }

    addSpecial(tokens) {
        tokens.forEach(t => {
            if (!this.vocab.has(t)) {
                this.vocab.set(t, this.id);
                this.reverse.set(this.id, t);
                this.id++;
            }
        });
    }

    tokenize(text) {
        return text.toLowerCase()
            .replace(/([^\w\s\[\]])/g, ' $1 ')
            .split(/\s+/)
            .filter(t => t);
    }

    buildVocab(text, minFreq = 1) {
        const tokens = this.tokenize(text);
        const counts = new Map();
        
        tokens.forEach(t => counts.set(t, (counts.get(t) || 0) + 1));
        
        for (const [token, count] of counts) {
            if (count >= minFreq && !this.vocab.has(token)) {
                this.vocab.set(token, this.id);
                this.reverse.set(this.id, token);
                this.id++;
            }
        }
    }

    train(text, special = ['[UNK]']) {
        this.vocab.clear();
        this.reverse.clear();
        this.id = 0;
        this.addSpecial(special);
        this.buildVocab(text);
    }

    encode(text) {
        const tokens = this.tokenize(text);
        return tokens.map(t => this.vocab.get(t) ?? this.vocab.get('[UNK]') ?? 0);
    }

    decode(ids) {
        const tokens = ids.map(id => this.reverse.get(id) || '[UNK]');
        return tokens.join(' ');
    }

    getVocabList() {
        return [...this.vocab.entries()]
            .sort((a,b) => a[1] - b[1])
            .map(([token, id]) => `${id}: "${token}"`);
    }
}

// === App Logic ===
let tokenizer = new Tokenizer();

document.getElementById('trainBtn').addEventListener('click', () => {
    const trainText = document.getElementById('trainText').value;
    const specials = document.getElementById('specialTokens').value
        .split(',')
        .map(s => s.trim())
        .filter(s => s);

    tokenizer.train(trainText, specials);

    document.getElementById('output').textContent =
        `Tokenizer trained!\nVocab size: ${tokenizer.vocab.size}`;
    document.getElementById('vocab').textContent =
        tokenizer.getVocabList().join('\n');
});

document.getElementById('encodeBtn').addEventListener('click', () => {
    const text = document.getElementById('encodeInput').value;
    const ids = tokenizer.encode(text);
    document.getElementById('output').textContent =
        `"${text}" → [${ids.join(', ')}]`;
});

document.getElementById('decodeBtn').addEventListener('click', () => {
    const ids = document.getElementById('decodeInput').value
        .split(',')
        .map(s => parseInt(s.trim()))
        .filter(n => !isNaN(n));

    const decoded = tokenizer.decode(ids);
    document.getElementById('output').textContent =
        `[${ids.join(', ')}] → "${decoded}"`;
});
