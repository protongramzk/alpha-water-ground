export class KuriMap {

    constructor({
        canvas,
        image,
        data = []
    }) {

        if (!(canvas instanceof HTMLCanvasElement)) {
            throw new TypeError(
                "KuriMap requires an HTMLCanvasElement"
            );
        }


        this.canvas = canvas;

        this.ctx =
            canvas.getContext("2d");


        this.image = image;


        this.places =
            Array.isArray(data)
                ? data
                : [];


        this.currentIndex = 0;

        this.currentPlace = null;


        this.okCallback = null;


        this.animationFrame = null;


        this.fade = 0;


        this.mounted = false;


        this.resizeObserver = null;


        this.buttons = {
            left: null,
            right: null,
            ok: null
        };


        /*
         * Snackbar tidak lagi digunakan
         * untuk nama node.
         *
         * Tetap disimpan agar kompatibel
         * dengan struktur lama.
         */

        this.snackbar = null;


        this.mapTransform = null;
    }


    /*
     * ========================================================
     * MOUNT
     * ========================================================
     */

    mount() {

        if (this.mounted) {
            return this;
        }


        this.mounted = true;


        this.createHUD();

        this.bindEvents();

        this.resize();

        this.select(0);

        this.startRender();


        this.resizeObserver =
            new ResizeObserver(() => {

                this.resize();

            });


        if (this.canvas.parentElement) {

            this.resizeObserver.observe(
                this.canvas.parentElement
            );

        }


        return this;
    }


    /*
     * ========================================================
     * IMAGE
     * ========================================================
     */

    setImage(image) {

        this.image = image;

        this.render();

        return this;
    }


    /*
     * ========================================================
     * DATA
     * ========================================================
     */

    setData(data) {

        if (!Array.isArray(data)) {

            throw new TypeError(
                "KuriMap data must be an array"
            );

        }


        this.places = data;

        this.currentIndex = 0;

        this.currentPlace = null;


        this.select(0);


        return this;
    }


    /*
     * ========================================================
     * HUD
     * ========================================================
     */

    createHUD() {

        const parent =
            this.canvas.parentElement;


        if (!parent) {

            throw new Error(
                "Canvas must have a parent element"
            );

        }


        parent.classList.add(
            "kurimap-container"
        );


        /*
         * Navigation
         */

        const navigation =
            document.createElement("div");


        navigation.className =
            "kurimap-navigation";


        this.buttons.left =
            document.createElement("button");


        this.buttons.left.className =
            "kurimap-button";


        this.buttons.left.textContent =
            "<";


        this.buttons.right =
            document.createElement("button");


        this.buttons.right.className =
            "kurimap-button";


        this.buttons.right.textContent =
            ">";


        navigation.append(
            this.buttons.left,
            this.buttons.right
        );


        /*
         * OK
         */

        this.buttons.ok =
            document.createElement("button");


        this.buttons.ok.className =
            "kurimap-ok";


        this.buttons.ok.textContent =
            "OK";


        /*
         * Snackbar lama.
         *
         * Kita kosongkan karena nama sekarang
         * dirender langsung di canvas.
         */

        this.snackbar =
            document.createElement("div");


        this.snackbar.className =
            "kurimap-snackbar";


        this.snackbar.textContent =
            "";


        parent.append(
            navigation,
            this.buttons.ok,
            this.snackbar
        );
    }


    /*
     * ========================================================
     * EVENTS
     * ========================================================
     */

    bindEvents() {

        this.buttons.left.addEventListener(
            "click",
            () => {

                this.previous();

            }
        );


        this.buttons.right.addEventListener(
            "click",
            () => {

                this.next();

            }
        );


        this.buttons.ok.addEventListener(
            "click",
            () => {

                this.confirm();

            }
        );


        window.addEventListener(
            "resize",
            () => {

                this.resize();

            }
        );
    }


    /*
     * ========================================================
     * SELECTION
     * ========================================================
     */

    select(index) {

        if (this.places.length === 0) {

            this.currentPlace = null;

            this.updateSnackbar();

            this.render();

            return;
        }


        /*
         * Circular selection
         */

        if (index < 0) {

            index =
                this.places.length - 1;

        }


        if (
            index >= this.places.length
        ) {

            index = 0;

        }


        this.currentIndex =
            index;


        this.currentPlace =
            this.places[index];


        /*
         * Nama tidak lagi masuk snackbar.
         */

        this.updateSnackbar();


        this.render();
    }


    next() {

        this.select(
            this.currentIndex + 1
        );

    }


    previous() {

        this.select(
            this.currentIndex - 1
        );

    }


    /*
     * ========================================================
     * SNACKBAR
     * ========================================================
     */

    updateSnackbar() {

        if (!this.snackbar) {
            return;
        }


        /*
         * Sengaja dikosongkan.
         *
         * Label node sekarang digambar
         * langsung di canvas.
         */

        this.snackbar.textContent =
            "";

    }


    /*
     * ========================================================
     * OK
     * ========================================================
     */

    confirm() {

        if (!this.currentPlace) {
            return;
        }


        const selectedPlace =
            this.currentPlace;


        this.fadeOut(
            () => {

                if (this.okCallback) {

                    this.okCallback(
                        selectedPlace
                    );

                }

            }
        );
    }


    onOk(callback) {

        if (
            typeof callback !== "function"
        ) {

            throw new TypeError(
                "onOk requires a function"
            );

        }


        this.okCallback =
            callback;


        return this;
    }


    /*
     * ========================================================
     * FADE
     * ========================================================
     */

    fadeOut(callback) {

        this.fade = 0;


        const duration = 450;


        const start =
            performance.now();


        const animate = now => {

            const progress =
                Math.min(
                    (now - start) / duration,
                    1
                );


            this.fade =
                progress;


            this.render();


            if (
                progress < 1
            ) {

                requestAnimationFrame(
                    animate
                );

            } else {

                this.ctx.fillStyle =
                    "#000";


                this.ctx.fillRect(
                    0,
                    0,
                    this.canvas.clientWidth,
                    this.canvas.clientHeight
                );


                callback?.();

            }

        };


        requestAnimationFrame(
            animate
        );
    }


    /*
     * ========================================================
     * RESIZE
     * ========================================================
     */

    resize() {

        const rect =
            this.canvas.getBoundingClientRect();


        const dpr =
            window.devicePixelRatio || 1;


        this.canvas.width =
            rect.width * dpr;


        this.canvas.height =
            rect.height * dpr;


        this.ctx.setTransform(
            dpr,
            0,
            0,
            dpr,
            0,
            0
        );


        this.render();
    }


    /*
     * ========================================================
     * RENDER LOOP
     * ========================================================
     */

    startRender() {

        const loop = () => {

            this.render();


            this.animationFrame =
                requestAnimationFrame(
                    loop
                );

        };


        loop();
    }


    /*
     * ========================================================
     * RENDER
     * ========================================================
     */

    render() {

        const ctx =
            this.ctx;


        const width =
            this.canvas.clientWidth;


        const height =
            this.canvas.clientHeight;


        ctx.clearRect(
            0,
            0,
            width,
            height
        );


        /*
         * Background
         */

        if (this.image) {

            this.drawImageFit(
                this.image,
                width,
                height
            );

        } else {

            ctx.fillStyle =
                "#000";


            ctx.fillRect(
                0,
                0,
                width,
                height
            );

        }


        /*
         * Semua node
         */

        this.drawAllNodes(
            width,
            height
        );


        /*
         * Fade
         */

        if (this.fade > 0) {

            ctx.fillStyle =
                `rgba(0,0,0,${this.fade})`;


            ctx.fillRect(
                0,
                0,
                width,
                height
            );

        }
    }


    /*
     * ========================================================
     * IMAGE FIT
     * ========================================================
     */

    drawImageFit(
        image,
        screenWidth,
        screenHeight
    ) {

        const imageWidth =
            image.naturalWidth ||
            image.width;


        const imageHeight =
            image.naturalHeight ||
            image.height;


        if (
            !imageWidth ||
            !imageHeight
        ) {

            return;

        }


        const scale =
            Math.min(
                screenWidth / imageWidth,
                screenHeight / imageHeight
            );


        const width =
            imageWidth * scale;


        const height =
            imageHeight * scale;


        const x =
            (screenWidth - width) / 2;


        const y =
            (screenHeight - height) / 2;


        this.ctx.drawImage(
            image,
            x,
            y,
            width,
            height
        );


        this.mapTransform = {

            x,

            y,

            width,

            height,

            scale

        };
    }


    /*
     * ========================================================
     * DRAW ALL NODES
     * ========================================================
     */

    drawAllNodes(
        screenWidth,
        screenHeight
    ) {

        if (!this.mapTransform) {
            return;
        }


        for (
            let i = 0;
            i < this.places.length;
            i++
        ) {

            const place =
                this.places[i];


            const selected =
                i === this.currentIndex;


            this.drawNode(
                place,
                selected,
                screenWidth,
                screenHeight
            );

        }
    }


    /*
     * ========================================================
     * DRAW NODE
     * ========================================================
     */

    drawNode(
        place,
        selected,
        screenWidth,
        screenHeight
    ) {

        const {
            x: mapX,
            y: mapY,
            scale
        } = this.mapTransform;


        /*
         * Koordinat map asli
         * → koordinat layar.
         */

        const x =
            mapX +
            place.x * scale;


        const y =
            mapY +
            place.y * scale;


        /*
         * Warna berdasarkan tipe.
         */

        const color =
            place.type === "direction"
                ? "#38d66b"
                : "#ffd83d";


        /*
         * ====================================================
         * PASSIVE POINTER
         * ====================================================
         *
         * Node biasa dibuat kecil.
         */

        if (!selected) {

            this.ctx.save();


            this.ctx.fillStyle =
                color;


            this.ctx.shadowColor =
                "rgba(0,0,0,.7)";


            this.ctx.shadowBlur =
                5;


            this.ctx.beginPath();


            this.ctx.arc(
                x,
                y,
                6,
                0,
                Math.PI * 2
            );


            this.ctx.fill();


            this.ctx.restore();


            return;
        }


        /*
         * ====================================================
         * ACTIVE POINTER
         * ====================================================
         */

        const time =
            performance.now();


        const pulse =
            (
                Math.sin(
                    time / 180
                ) + 1
            ) / 2;


        /*
         * Outer pulse
         */

        const outerRadius =
            10 +
            pulse * 8;


        this.ctx.save();


        this.ctx.globalAlpha =
            0.25 -
            pulse * 0.08;


        this.ctx.fillStyle =
            color;


        this.ctx.shadowColor =
            color;


        this.ctx.shadowBlur =
            15 +
            pulse * 12;


        this.ctx.beginPath();


        this.ctx.arc(
            x,
            y,
            outerRadius,
            0,
            Math.PI * 2
        );


        this.ctx.fill();


        this.ctx.restore();


        /*
         * Main pointer
         */

        this.ctx.save();


        this.ctx.fillStyle =
            color;


        this.ctx.shadowColor =
            color;


        this.ctx.shadowBlur =
            12 +
            pulse * 8;


        this.ctx.beginPath();


        this.ctx.arc(
            x,
            y,
            7,
            0,
            Math.PI * 2
        );


        this.ctx.fill();


        this.ctx.restore();


        /*
         * ====================================================
         * LABEL
         * ====================================================
         */

        if (place.name) {

            this.drawNodeLabel(
                place.name,
                x,
                y
            );

        }
    }


    /*
     * ========================================================
     * NODE LABEL
     * ========================================================
     */

    drawNodeLabel(
    text,
    x,
    y
) {
    const ctx = this.ctx;

    const canvasWidth =
        this.canvas.clientWidth;

    const canvasHeight =
        this.canvas.clientHeight;

    ctx.save();

    ctx.font =
        "600 14px system-ui, sans-serif";

    ctx.textAlign =
        "center";

    ctx.textBaseline =
        "top";

    const offset = 14;

    let labelX = x;
    let labelY = y + offset;

    /*
     * ========================================================
     * HITUNG LEBAR TEKS
     * ========================================================
     */

    const metrics =
        ctx.measureText(text);

    const textWidth =
        metrics.width;

    /*
     * Padding dari tepi canvas.
     */

    const padding = 8;

    /*
     * ========================================================
     * CLAMP HORIZONTAL
     * ========================================================
     *
     * Kalau titik berada terlalu kiri/kanan,
     * teks digeser agar tetap masuk canvas.
     */

    const minX =
        textWidth / 2 + padding;

    const maxX =
        canvasWidth -
        textWidth / 2 -
        padding;

    labelX =
        Math.max(
            minX,
            Math.min(
                labelX,
                maxX
            )
        );


    /*
     * ========================================================
     * CLAMP VERTICAL
     * ========================================================
     *
     * Kalau titik terlalu bawah,
     * label dinaikkan.
     */

    const fontSize = 14;

    const labelHeight =
        fontSize + 6;

    if (
        labelY + labelHeight >
        canvasHeight - padding
    ) {

        labelY =
            canvasHeight -
            labelHeight -
            padding;

    }


    /*
     * Kalau titik terlalu atas sebenarnya
     * label masih aman karena label berada
     * di bawah pointer.
     *
     * Tapi tetap kita jaga agar tidak keluar.
     */

    if (labelY < padding) {

        labelY =
            padding;

    }


    /*
     * ========================================================
     * TEXT STROKE
     * ========================================================
     */

    ctx.lineJoin =
        "round";

    ctx.lineWidth =
        5;

    ctx.strokeStyle =
        "rgba(0,0,0,.95)";

    ctx.strokeText(
        text,
        labelX,
        labelY
    );


    /*
     * ========================================================
     * TEXT
     * ========================================================
     */

    ctx.fillStyle =
        "#fff";

    ctx.fillText(
        text,
        labelX,
        labelY
    );


    ctx.restore();
}


    /*
     * ========================================================
     * DESTROY
     * ========================================================
     */

    destroy() {

        if (
            this.animationFrame
        ) {

            cancelAnimationFrame(
                this.animationFrame
            );

            this.animationFrame =
                null;
        }


        this.resizeObserver?.disconnect();


        this.resizeObserver =
            null;


        this.mounted =
            false;
    }
}