window.Places = {
    // --- SCHOOL ZONE ---
    smk2: {
        id: "smk2",
        html: `
            <div class="site-page school-page">
                <header class="school-header">
                    <div class="school-logo">EMHS</div>
                    <div>
                        <h1>Economy & Management High School 02</h1>
                        <p>School Information & Student Portal</p>
                    </div>
                </header>
                <main class="school-content">
                    <section class="hero">
                        <h2>Portal Akademik</h2>
                        <p>Selamat datang di EMHS 02. Asah keahlian manajemen dan ekonomi di sini!</p>
                    </section>
                    <section class="minigame-card">
                        <h3>🧮 Mini Game: Latihan Hitung Kasir cepat</h3>
                        <p id="smk2-q">Berapa Total: <span id="smk2-num1">0</span> + <span id="smk2-num2">0</span>?</p>
                        <input type="number" id="smk2-input" placeholder="Jawabanmu...">
                        <button onclick="checkSmk2Answer()">Submit</button>
                        <p id="smk2-result" class="game-feedback"></p>
                    </section>
                </main>
            </div>
        `,
        css: `
            .school-page { background: #f4f6f8; color: #17202a; min-height: 100%; font-family: system-ui; }
            .school-header { padding: 24px; display: flex; gap: 16px; align-items: center; background: #ffffff; border-bottom: 1px solid #ddd; }
            .school-logo { width: 52px; height: 52px; border-radius: 12px; background: #17202a; color: white; display: grid; place-items: center; font-weight: 800; }
            .school-header h1 { margin: 0; font-size: 20px; }
            .school-header p { margin: 4px 0 0; color: #777; }
            .school-content { padding: 30px; display: flex; flex-direction: column; gap: 20px; }
            .hero { padding: 24px; border-radius: 16px; background: #dfe9f2; }
            .minigame-card { padding: 20px; background: white; border-radius: 12px; border: 1px solid #cbd5e1; }
            .minigame-card input { padding: 8px; font-size: 14px; border: 1px solid #ccc; border-radius: 6px; }
            .minigame-card button { padding: 8px 16px; background: #17202a; color: white; border: none; border-radius: 6px; cursor: pointer; }
            .game-feedback { font-weight: bold; margin-top: 10px; }
        `,
        script: `
            (function() {
                const n1 = Math.floor(Math.random() * 50) + 10;
                const n2 = Math.floor(Math.random() * 50) + 10;
                const el1 = document.getElementById('smk2-num1');
                const el2 = document.getElementById('smk2-num2');
                if(el1 && el2) { el1.innerText = n1; el2.innerText = n2; }
                window.checkSmk2Answer = function() {
                    const ans = parseInt(document.getElementById('smk2-input').value);
                    const res = document.getElementById('smk2-result');
                    if(ans === (n1 + n2)) {
                        res.innerText = "✅ Tepat Sekali! Kemampuan akuntansi kamu mantap.";
                        res.style.color = "green";
                    } else {
                        res.innerText = "❌ Kurang tepat, coba hitung lagi!";
                        res.style.color = "red";
                    }
                }
            })();
        `
    },

    smk4: {
        id: "smk4",
        html: `
            <div class="site-page tech-page">
                <nav class="tech-nav">
                    <strong>TECHNOLOGY HS 04</strong>
                    <span>SYSTEM ONLINE</span>
                </nav>
                <main>
                    <section class="tech-hero">
                        <small>TERMINAL ACCESS</small>
                        <h1>Technology High School 04</h1>
                        <p>Engineering · Software · Cyber Systems</p>
                    </section>
                    <section class="minigame-card-dark">
                        <h3>⚡ Mini Game: Speed Coding Bug Fix</h3>
                        <p>Klik tombol di bawah secepat mungkin sebelum sistem overload!</p>
                        <div class="status-bar"><div id="smk4-progress"></div></div>
                        <button id="smk4-btn" onclick="fixBugSmk4()">FIX BUG (0%)</button>
                    </section>
                </main>
            </div>
        `,
        css: `
            .tech-page { min-height: 100%; background: #080b10; color: #e8f1ff; font-family: monospace; }
            .tech-nav { padding: 18px 24px; border-bottom: 1px solid #263342; display: flex; justify-content: space-between; }
            .tech-nav span { color: #5cffb0; font-size: 12px; }
            .tech-hero { padding: 40px 35px; background: linear-gradient(135deg, #101b2c, #182c42); }
            .tech-hero small { color: #5cffb0; }
            .tech-hero h1 { font-size: 32px; margin: 12px 0; }
            .tech-hero p { color: #8ea3b8; }
            .minigame-card-dark { margin: 25px; padding: 20px; background: #0d131a; border: 1px solid #263342; border-radius: 8px; }
            .status-bar { width: 100%; height: 16px; background: #1a2433; margin: 15px 0; border-radius: 8px; overflow: hidden; }
            #smk4-progress { width: 0%; height: 100%; background: #5cffb0; transition: width 0.1s; }
            .minigame-card-dark button { padding: 10px 20px; background: #5cffb0; color: #080b10; border: none; font-weight: bold; cursor: pointer; border-radius: 4px; }
        `,
        script: `
            (function() {
                let progress = 0;
                window.fixBugSmk4 = function() {
                    if(progress < 100) {
                        progress += 20;
                        document.getElementById('smk4-progress').style.width = progress + '%';
                        document.getElementById('smk4-btn').innerText = 'FIX BUG (' + progress + '%)';
                        if(progress >= 100) {
                            document.getElementById('smk4-btn').innerText = 'SYSTEM PATCHED! 🚀';
                            document.getElementById('smk4-btn').style.background = '#38bdf8';
                        }
                    }
                }
            })();
        `
    },

    // --- AREA HKSN ---
    bike_shop: {
        id: "bike_shop",
        html: `
            <div class="site-page bike-page">
                <header>
                    <h1>🚴 HKSN Bike & Custom Shop</h1>
                    <p>Pusat Rantai, Gear Ratio, & Setup Fixed Gear</p>
                </header>
                <main>
                    <section class="calculator-box">
                        <h3>⚙️ Gear Ratio Calculator</h3>
                        <div class="calc-inputs">
                            <label>Chainring (Depan): <input type="number" id="chainring" value="48"></label>
                            <label>Cog (Belakang): <input type="number" id="cog" value="15"></label>
                        </div>
                        <button onclick="calcRatio()">Hitung Ratio</button>
                        <div id="ratio-result" class="ratio-out">Ratio: 3.20</div>
                    </section>
                </main>
            </div>
        `,
        css: `
            .bike-page { min-height: 100%; background: #121212; color: #f5f5f5; font-family: system-ui; padding: 24px; }
            .bike-page header h1 { margin: 0; color: #facc15; }
            .calculator-box { background: #1e1e1e; padding: 20px; border-radius: 12px; margin-top: 20px; border: 1px solid #333; }
            .calc-inputs { display: flex; flex-direction: column; gap: 10px; margin: 15px 0; }
            .calc-inputs input { width: 80px; padding: 6px; background: #2a2a2a; border: 1px solid #444; color: white; border-radius: 4px; }
            .calculator-box button { padding: 10px 20px; background: #facc15; color: black; font-weight: bold; border: none; border-radius: 6px; cursor: pointer; }
            .ratio-out { margin-top: 15px; font-size: 18px; font-weight: bold; color: #4ade80; }
        `,
        script: `
            window.calcRatio = function() {
                const cr = parseFloat(document.getElementById('chainring').value) || 0;
                const cog = parseFloat(document.getElementById('cog').value) || 1;
                const ratio = (cr / cog).toFixed(2);
                document.getElementById('ratio-result').innerText = 'Ratio: ' + ratio + ' (' + (ratio > 3.5 ? 'Berat/Speed' : 'Ringan/Cadence') + ')';
            }
        `
    },

    magma_chicken: {
        id: "magma_chicken",
        html: `
            <div class="site-page chicken-page">
                <header>
                    <h1>🔥 Magma Chicken HKSN</h1>
                    <p>Ayam Goreng Pedas Level Spektakuler!</p>
                </header>
                <main>
                    <div class="menu-box">
                        <h3>🍗 Mini Game: Makan Pedas Tap Challenge</h3>
                        <p>Habiskan 1 Porsi Magma Chicken Level 10 dalam 5 detik!</p>
                        <div id="chicken-count" class="chicken-score">Sisa Gigitan: 10</div>
                        <button id="eat-btn" onclick="eatChicken()">GIGIT! 🍗</button>
                        <p id="eat-msg"></p>
                    </div>
                </main>
            </div>
        `,
        css: `
            .chicken-page { min-height: 100%; background: #450a0a; color: #fef2f2; font-family: system-ui; padding: 24px; text-align: center; }
            .chicken-page h1 { color: #f97316; }
            .menu-box { background: #7f1d1d; padding: 30px; border-radius: 16px; margin-top: 20px; border: 2px solid #ef4444; }
            .chicken-score { font-size: 24px; font-weight: bold; margin: 15px 0; color: #facc15; }
            #eat-btn { padding: 14px 28px; font-size: 18px; background: #dc2626; color: white; border: none; border-radius: 50px; font-weight: bold; cursor: pointer; box-shadow: 0 4px 10px rgba(0,0,0,0.3); }
            #eat-btn:active { transform: scale(0.95); }
        `,
        script: `
            (function() {
                let bites = 10;
                window.eatChicken = function() {
                    if(bites > 0) {
                        bites--;
                        document.getElementById('chicken-count').innerText = 'Sisa Gigitan: ' + bites;
                        if(bites === 0) {
                            document.getElementById('eat-msg').innerText = '🔥 PEDAS MANTAP! Kamu Juara Makan Magma!';
                            document.getElementById('eat-btn').disabled = true;
                            document.getElementById('eat-btn').style.background = '#6b7280';
                        }
                    }
                }
            })();
        `
    },

    emcoffee: {
        id: "emcoffee",
        html: `
            <div class="site-page coffee-page">
                <header>
                    <h1>☕ Energy Mass Coffee</h1>
                    <p>Tempat Nongkrong & Seduh Kopi Minimalis</p>
                </header>
                <main>
                    <div class="coffee-builder">
                        <h3>☕ Mini Game: Seduh Espresso Kamu</h3>
                        <p>Pilih Campuran Kopi:</p>
                        <div class="ingredients">
                            <button onclick="addIng('Espresso ')">☕ Espresso</button>
                            <button onclick="addIng('Susu ')">🥛 Susu</button>
                            <button onclick="addIng('Gula Aren ')">🌴 Gula Aren</button>
                        </div>
                        <div class="cup">Cangkir: <span id="cup-content">Kosong</span></div>
                        <button class="reset-btn" onclick="resetCup()">Reset Cangkir</button>
                    </div>
                </main>
            </div>
        `,
        css: `
            .coffee-page { min-height: 100%; background: #27272a; color: #f4f4f5; font-family: system-ui; padding: 24px; }
            .coffee-page h1 { color: #d97706; }
            .coffee-builder { background: #3f3f46; padding: 24px; border-radius: 14px; margin-top: 20px; }
            .ingredients { display: flex; gap: 10px; margin: 15px 0; flex-wrap: wrap; }
            .ingredients button { padding: 10px 14px; background: #71717a; border: none; color: white; border-radius: 8px; cursor: pointer; }
            .cup { padding: 15px; background: #18181b; border-radius: 8px; font-weight: bold; color: #fbbf24; margin: 15px 0; }
            .reset-btn { background: #ef4444; color: white; border: none; padding: 8px 14px; border-radius: 6px; cursor: pointer; }
        `,
        script: `
            (function() {
                let items = [];
                window.addIng = function(item) {
                    items.push(item);
                    document.getElementById('cup-content').innerText = items.join('+ ');
                }
                window.resetCup = function() {
                    items = [];
                    document.getElementById('cup-content').innerText = 'Kosong';
                }
            })();
        `
    },

    // --- GREEN VILLE & FLORER MARKET ---
    snack_bazaar: {
        id: "snack_bazaar",
        html: `
            <div class="site-page snack-page">
                <header>
                    <div class="brand">🍪 Snack Bazaar</div>
                    <div>OPEN 24/7</div>
                </header>
                <main>
                    <h1>Today's Snacks</h1>
                    <div class="products">
                        <div onclick="alert('Kamu membeli Donut!')"><span>🍩</span><b>Donut</b><small>Klik untuk Beli</small></div>
                        <div onclick="alert('Kamu membeli Cold Drink!')"><span>🥤</span><b>Cold Drink</b><small>Klik untuk Beli</small></div>
                        <div onclick="alert('Kamu membeli Cookies!')"><span>🍪</span><b>Cookies</b><small>Klik untuk Beli</small></div>
                    </div>
                </main>
            </div>
        `,
        css: `
            .snack-page { min-height: 100%; background: #fff5df; color: #392714; font-family: system-ui; padding: 20px; }
            .snack-page header { padding: 12px; background: white; display: flex; justify-content: space-between; border-radius: 8px; font-weight: bold; }
            .products { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 15px; margin-top: 20px; }
            .products > div { padding: 20px; background: white; border-radius: 16px; text-align: center; cursor: pointer; transition: transform 0.1s; }
            .products > div:hover { transform: scale(1.03); }
            .products span { font-size: 35px; display: block; }
        `
    },

    kite_store: {
        id: "kite_store",
        html: `
            <div class="site-page kite-page">
                <header>🪁 KITE STORE</header>
                <main>
                    <h1>Fly Something Higher.</h1>
                    <p>Koleksi layangan & benang gelasan pilihan.</p>
                    <button onclick="flyKite()">🚀 Terbangkan Layangan</button>
                    <div id="kite-sky" class="sky-box">☁️ (Layangan belum terbang)</div>
                </main>
            </div>
        `,
        css: `
            .kite-page { min-height: 100%; background: #eee6ff; color: #29163f; font-family: system-ui; padding: 24px; }
            .kite-page button { padding: 12px 20px; border: 0; border-radius: 10px; background: #29163f; color: white; cursor: pointer; font-weight: bold; }
            .sky-box { margin-top: 20px; padding: 30px; background: #c084fc; color: white; border-radius: 12px; font-size: 20px; text-align: center; }
        `,
        script: `
            window.flyKite = function() {
                const sky = document.getElementById('kite-sky');
                sky.innerText = '🪁... ☁️ Layanganmu terbang tinggi di udara!';
            }
        `
    },

    mys_place: {
        id: "mys_place",
        html: `
            <div class="site-page mystery-page">
                <div class="noise">UNKNOWN LOCATION // ANOMALY DETECTED</div>
                <main>
                    <div class="question">?</div>
                    <h1>Mysterious Place</h1>
                    <p>Area terlarang atau rahasia.</p>
                    <button class="hack-btn" onclick="hackSystem()">Decrypt Signal</button>
                    <p id="hack-out" style="margin-top:15px;"></p>
                </main>
            </div>
        `,
        css: `
            .mystery-page { min-height: 100%; background: #07070c; color: #d8d8ff; font-family: monospace; text-align: center; padding: 30px; }
            .question { margin: 20px auto; width: 80px; height: 80px; border: 1px solid #6556a8; border-radius: 50%; display: grid; place-items: center; font-size: 40px; color: #a99cff; }
            .hack-btn { padding: 10px 20px; background: #6556a8; color: white; border: none; font-family: monospace; cursor: pointer; border-radius: 4px; }
        `,
        script: `
            window.hackSystem = function() {
                document.getElementById('hack-out').innerText = 'ERROR 404: ACCESS DENIED BY SYSTEM';
            }
        `
    },

    swift_market: {
        id: "swift_market",
        html: `
            <div class="site-page market-page">
                <header><strong>SwiftBird Market</strong> <span>MARKET</span></header>
                <main>
                    <h1>SwiftBird Market</h1>
                    <p>Pasar serba ada untuk kebutuhan harian.</p>
                    <div class="market-list">
                        <div>🥬 Sayur Segar</div>
                        <div>🍚 Sembako</div>
                        <div>🛍️ Kebutuhan Harian</div>
                    </div>
                </main>
            </div>
        `,
        css: `
            .market-page { min-height: 100%; background: #f5f7f3; color: #202820; font-family: system-ui; padding: 24px; }
            .market-list { display: grid; gap: 10px; margin-top: 20px; }
            .market-list div { padding: 16px; background: white; border-radius: 10px; border: 1px solid #dce3d8; font-weight: bold; }
        `
    },

    flower_shop: {
        id: "flower_shop",
        html: `
            <div class="site-page flower-page">
                <header>🌷 Flower Shop</header>
                <main>
                    <h1>Flowers for Today</h1>
                    <p>Pilih bunga segar favoritmu:</p>
                    <div class="flowers">
                        <span onclick="alert('Kamu memilih Bunga Tulip 🌷')">🌷</span>
                        <span onclick="alert('Kamu memilih Bunga Mawar 🌹')">🌹</span>
                        <span onclick="alert('Kamu memilih Bunga Matahari 🌻')">🌻</span>
                        <span onclick="alert('Kamu memilih Bunga Sakura 🌸')">🌸</span>
                    </div>
                </main>
            </div>
        `,
        css: `
            .flower-page { min-height: 100%; background: #fff3f7; color: #42202c; font-family: system-ui; text-align: center; padding: 24px; }
            .flowers { margin-top: 30px; font-size: 45px; display: flex; justify-content: center; gap: 20px; cursor: pointer; }
        `
    },

    snack_shop: {
        id: "snack_shop",
        html: `
            <div class="site-page quick-snack-page">
                <header>Snack Shop</header>
                <main>
                    <h1>Quick Snack</h1>
                    <p>Ambil camilan cepat sebelum melanjutkan perjalanan.</p>
                    <button onclick="alert('Menu: Popcorn, Soda, Chips')">View Menu</button>
                </main>
            </div>
        `,
        css: `
            .quick-snack-page { min-height: 100%; background: #fff8ef; color: #402615; font-family: system-ui; padding: 24px; }
            .quick-snack-page header { padding: 12px; background: #402615; color: white; font-weight: bold; border-radius: 6px; }
            .quick-snack-page button { margin-top: 15px; padding: 10px 18px; border: 0; border-radius: 8px; background: #402615; color: white; cursor: pointer; }
        `
    }
};
