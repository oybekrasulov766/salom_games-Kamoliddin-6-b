let scene = new THREE.Scene();

let camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

let renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// LIGHT
let light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 10, 7);
scene.add(light);

// FLOOR
let floor = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100),
  new THREE.MeshStandardMaterial({ color: 0x222222 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -2;
scene.add(floor);

// PLAYER (gun)
let gun = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 3),
  new THREE.MeshStandardMaterial({ color: 0x00ff00 })
);
gun.position.set(0, -1, -5);
scene.add(gun);

camera.position.z = 5;

let bullets = [];
let enemies = [];

let score = 0;
let hp = 100;

// CONTROLS
let keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// SHOOT
window.addEventListener("click", () => {
  let bullet = new THREE.Mesh(
    new THREE.SphereGeometry(0.2),
    new THREE.MeshStandardMaterial({ color: 0xffff00 })
  );
  bullet.position.copy(camera.position);
  scene.add(bullet);
  bullets.push(bullet);
});

// ENEMY SPAWN
function spawnEnemy() {
  let enemy = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0xff0000 })
  );
  enemy.position.set((Math.random() - 0.5) * 20, 0, -30);
  scene.add(enemy);
  enemies.push(enemy);
}

setInterval(spawnEnemy, 1200);

// GAME LOOP
function animate() {
  requestAnimationFrame(animate);

  // MOVE PLAYER
  if (keys["a"]) camera.position.x -= 0.1;
  if (keys["d"]) camera.position.x += 0.1;
  if (keys["w"]) camera.position.z -= 0.1;
  if (keys["s"]) camera.position.z += 0.1;

  // BULLETS
  bullets.forEach((b, i) => {
    b.position.z -= 0.5;
    if (b.position.z < -100) {
      scene.remove(b);
      bullets.splice(i, 1);
    }
  });

  // ENEMIES
  enemies.forEach((e, ei) => {
    e.position.z += 0.08;

    // HIT
    bullets.forEach((b, bi) => {
      if (b.position.distanceTo(e.position) < 1) {
        scene.remove(e);
        scene.remove(b);
        enemies.splice(ei, 1);
        bullets.splice(bi, 1);

        score++;
        document.getElementById("score").innerText = score;
      }
    });

    // DAMAGE
    if (e.position.z > camera.position.z) {
      hp -= 10;
      document.getElementById("hp").innerText = hp;

      scene.remove(e);
      enemies.splice(ei, 1);

      if (hp <= 0) {
        alert("GAME OVER! Score: " + score);
        location.reload();
      }
    }
  });

  renderer.render(scene, camera);
}

animate();