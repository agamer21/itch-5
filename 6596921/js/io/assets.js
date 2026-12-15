import { Sample } from "../audio/sample.js";
import { Tilemap } from "../common/tilemap.js";
export class Assets {
    constructor(audio, renderer) {
        this.loaded = 0;
        this.totalAssets = 0;
        this.hasLoaded = () => this.loaded >= this.totalAssets;
        // In range [0,1], actually...
        this.getLoadingPercentage = () => this.totalAssets == 0 ? 1.0 : this.loaded / this.totalAssets;
        this.bitmaps = new Map();
        this.samples = new Map();
        this.tilemaps = new Map();
        this.audioContext = audio.getContext();
        this.renderer = renderer;
    }
    loadTextFile(path, type, func) {
        ++this.totalAssets;
        let xobj = new XMLHttpRequest();
        xobj.overrideMimeType("text/" + type);
        xobj.open("GET", path, true);
        xobj.onreadystatechange = () => {
            if (xobj.readyState == 4) {
                if (String(xobj.status) == "200") {
                    func(xobj.responseText);
                }
                ++this.loaded;
            }
        };
        xobj.send(null);
    }
    loadItems(jsonData, func, basePathName, arrayName) {
        let path = jsonData[basePathName];
        let objects = jsonData[arrayName];
        if (path != undefined && objects != undefined) {
            path = jsonData[basePathName];
            for (let o of objects) {
                func(o["name"], path + o["path"]);
            }
        }
    }
    loadBitmap(name, path) {
        ++this.totalAssets;
        let image = new Image();
        image.onload = (_) => {
            ++this.loaded;
            this.bitmaps.set(name, this.renderer.createBitmap(image));
        };
        image.src = path;
    }
    loadTilemap(name, path) {
        ++this.totalAssets;
        this.loadTextFile(path, "xml", (str) => {
            this.tilemaps.set(name, new Tilemap(str));
            ++this.loaded;
        });
    }
    loadSample(name, path) {
        ++this.totalAssets;
        let xobj = new XMLHttpRequest();
        xobj.open("GET", path, true);
        xobj.responseType = "arraybuffer";
        xobj.onload = () => {
            if (xobj.readyState == 4) {
                this.audioContext.decodeAudioData(xobj.response, (data) => {
                    ++this.loaded;
                    this.samples.set(name, new Sample(this.audioContext, data));
                });
            }
        };
        xobj.send(null);
    }
    parseIndexFile(path) {
        this.loadTextFile(path, "json", (s) => {
            let data = JSON.parse(s);
            this.loadItems(data, (name, path) => {
                this.loadBitmap(name, path);
            }, "bitmapPath", "bitmaps");
            this.loadItems(data, (name, path) => {
                this.loadTilemap(name, path);
            }, "tilemapPath", "tilemaps");
            this.loadItems(data, (name, path) => {
                this.loadSample(name, path);
            }, "samplePath", "samples");
        });
    }
    getBitmap(name) {
        return this.bitmaps.get(name);
    }
    getSample(name) {
        return this.samples.get(name);
    }
    getTilemap(name) {
        return this.tilemaps.get(name);
    }
}
