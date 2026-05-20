import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. 基本設置：場景、相機、渲染器
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x222222); // 深灰色背景，比較有舞台感

// 相機參數：視角 75 度、長寬比、近裁切面、遠裁切面
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 1.5, 4); // 攝影機稍微往上、往後拉，才看得到全身

const renderer = new THREE.WebGLRenderer({ antialias: true }); // 開啟反鋸齒
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 2. 加入燈光 (沒有光的話，模型會是全黑的)
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8); // 基礎環境光
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1); // 模擬主舞台光
directionalLight.position.set(2, 5, 3);
scene.add(directionalLight);

// 3. 軌道控制器 (讓滑鼠可以旋轉視角)
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1, 0); // 將旋轉中心設定在人物大約腰部的高度
controls.update();

// 全域變數，用來控制動畫
let mixer;
const clock = new THREE.Clock();

// 4. 載入 3D 模型 (.glb) 與動畫
const loader = new GLTFLoader();

loader.load(
    'models/dance.glb', 
    function (gltf) {
        const model = gltf.scene;
        scene.add(model);

        // 啟動動畫混合器
        mixer = new THREE.AnimationMixer(model);
        
        // 這個模型裡面有好幾個動畫，'Dance' 通常在陣列的第 0 或第 1 個位置
        // 我們直接抓取第一個動畫 (gltf.animations[0]) 來播放
        if (gltf.animations && gltf.animations.length > 0) {
            // 這個特定的機器人模型，Dance 動畫的名稱剛好叫 'Dance'
            const clip = THREE.AnimationClip.findByName(gltf.animations, 'Dance');
            const action = mixer.clipAction(clip || gltf.animations[0]); 
            action.play();
        }

        console.log("模型與動畫載入成功！");
    },
    undefined,
    function (error) {
        console.error('模型載入失敗，請檢查檔案名稱或路徑', error);
    }
);

// 5. 渲染迴圈 (讓畫面以每秒 60 幀持續更新)
function animate() {
    requestAnimationFrame(animate);
    
    // 更新動畫的影格
    const delta = clock.getDelta();
    if (mixer) mixer.update(delta);

    controls.update(); // 更新滑鼠控制
    renderer.render(scene, camera);
}
animate();

// 6. 處理視窗大小改變，避免模型變形
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// 7. 加入背景音樂模組
const listener = new THREE.AudioListener();
camera.add(listener); // 將耳朵 (Listener) 綁定在攝影機上

const sound = new THREE.Audio(listener);
const audioLoader = new THREE.AudioLoader();

// 載入音樂檔案 (請確保你的資料夾裡有 music.mp3)
audioLoader.load('music.mp3', function(buffer) {
    sound.setBuffer(buffer);
    sound.setLoop(true); // 設定重複播放
    sound.setVolume(0.5); // 音量 50%
    console.log("音樂載入完成！請點擊畫面播放。");
});

// 突破瀏覽器限制：設定滑鼠點擊畫面後，才開始播放音樂
window.addEventListener('click', () => {
    if (sound.buffer && !sound.isPlaying) {
        sound.play();
        console.log("開始播放音樂！");
    }
});