/**
 * Lightweight, self-contained Three.js PBR 3D Model Inspector Studio runtime
 * injected into generated previews whenever the AI places a `[data-vrm-3d]` stage
 * or uses Three.js. Supports 360° drag orbit, zoom, auto-spin, wireframe X-ray,
 * live material color swatches, and 9 multi-mesh PBR 3D models at 60 FPS.
 */
export const THREE_CDN_HEAD_TAG = `<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>`;

export const THREE_STUDIO_RUNTIME_SNIPPET = `
<script>
(function(){
  function boot3D(){
    if (typeof window.THREE === "undefined") return;
    var THREE = window.THREE;

  function buildProceduralModel(kind, mainHex, accentHex) {
    var root = new THREE.Group();
    var bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(mainHex || "#00E5FF"),
      metalness: 0.72,
      roughness: 0.22
    });
    var darkMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.55,
      roughness: 0.35
    });
    var glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      metalness: 0.1,
      roughness: 0.08,
      transmission: 0.45,
      transparent: true,
      opacity: 0.78
    });
    var glowMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentHex || "#751FFF"),
      emissive: new THREE.Color(accentHex || "#751FFF"),
      emissiveIntensity: 1.4,
      metalness: 0.3,
      roughness: 0.2
    });

    var colorTargets = [bodyMat];
    var k = String(kind || "abstract-orb").toLowerCase();

    if (k === "supercar" || k === "car") {
      var chassis = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.42, 1.25), bodyMat);
      chassis.position.y = 0.42;
      root.add(chassis);

      var hood = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 1.16), bodyMat);
      hood.position.set(0.75, 0.58, 0);
      hood.rotation.z = -0.14;
      root.add(hood);

      var cabin = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 1.02), glassMat);
      cabin.position.set(-0.1, 0.78, 0);
      root.add(cabin);

      var wing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 1.32), darkMat);
      wing.position.set(-1.28, 0.88, 0);
      root.add(wing);

      var headLight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 1.08), glowMat);
      headLight.position.set(1.36, 0.46, 0);
      root.add(headLight);

      var tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.12), new THREE.MeshStandardMaterial({ color: 0xff2a4b, emissive: 0xff2a4b, emissiveIntensity: 1.6 }));
      tailLight.position.set(-1.36, 0.48, 0);
      root.add(tailLight);

      [[-0.82, 0.64], [0.82, 0.64], [-0.82, -0.64], [0.82, -0.64]].forEach(function(pos){
        var wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 24), darkMat);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(pos[0], 0.32, pos[1]);
        root.add(wheel);
        var rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 16), glowMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(pos[0], 0.32, pos[1]);
        root.add(rim);
      });
    } else if (k === "watch") {
      var caseMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.28, 48), bodyMat);
      caseMesh.rotation.x = Math.PI / 2;
      root.add(caseMesh);
      var bezel = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.07, 16, 48), glowMat);
      bezel.position.z = 0.14;
      root.add(bezel);
      var dial = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.04, 48), darkMat);
      dial.rotation.x = Math.PI / 2;
      dial.position.z = 0.13;
      root.add(dial);
      var hand1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 0.04), glowMat);
      hand1.position.set(0, 0.18, 0.17);
      root.add(hand1);
      var hand2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.04), bodyMat);
      hand2.position.set(0.14, 0, 0.18);
      root.add(hand2);
      var strapTop = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.95, 0.12), darkMat);
      strapTop.position.set(0, 1.1, -0.02);
      root.add(strapTop);
      var strapBot = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.95, 0.12), darkMat);
      strapBot.position.set(0, -1.1, -0.02);
      root.add(strapBot);
      root.position.y = 0.85;
    } else if (k === "architecture" || k === "building" || k === "villa") {
      var base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 2.0), darkMat);
      base.position.y = 0.07;
      root.add(base);
      var t1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.1, 0.95), glassMat);
      t1.position.set(-0.35, 1.12, 0);
      root.add(t1);
      var t2 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.45, 0.82), bodyMat);
      t2.position.set(0.55, 0.8, 0.18);
      root.add(t2);
      for (var fl = 0; fl < 6; fl++) {
        var slab = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.05, 1.04), fl === 5 ? glowMat : bodyMat);
        slab.position.set(-0.35, 0.35 + fl * 0.34, 0);
        root.add(slab);
      }
      var crown = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.12), glowMat);
      crown.position.set(-0.35, 2.4, 0);
      root.add(crown);
    } else if (k === "vr-headset" || k === "vr") {
      var visor = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.72, 0.65), darkMat);
      visor.position.set(0, 0.85, 0.2);
      root.add(visor);
      var frontPlate = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.62, 0.12), bodyMat);
      frontPlate.position.set(0, 0.85, 0.52);
      root.add(frontPlate);
      var opticBar = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.11, 0.14), glowMat);
      opticBar.position.set(0, 0.85, 0.55);
      root.add(opticBar);
      var band = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.09, 16, 48, Math.PI * 1.2), darkMat);
      band.rotation.x = Math.PI / 2;
      band.rotation.z = Math.PI * 0.9;
      band.position.set(0, 0.85, -0.2);
      root.add(band);
    } else if (k === "device" || k === "phone" || k === "laptop") {
      var frame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 2.04, 0.1), bodyMat);
      frame.position.y = 1.08;
      root.add(frame);
      var screen = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.92, 0.11), darkMat);
      screen.position.y = 1.08;
      root.add(screen);
      var uiGlow = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.42, 0.12), glowMat);
      uiGlow.position.set(0, 1.38, 0.01);
      root.add(uiGlow);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.025, 12, 48), glowMat);
      ring.position.y = 1.08;
      ring.rotation.x = 0.6;
      root.add(ring);
    } else if (k === "bottle" || k === "perfume") {
      var body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.45, 0.58), glassMat);
      body.position.y = 0.78;
      root.add(body);
      var core = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.15, 0.42), bodyMat);
      core.position.y = 0.72;
      root.add(core);
      var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.26, 24), glowMat);
      neck.position.y = 1.62;
      root.add(neck);
      var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.36, 8), darkMat);
      cap.position.y = 1.9;
      root.add(cap);
    } else if (k === "coffee" || k === "cup") {
      var saucer = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.75, 0.12, 36), bodyMat);
      saucer.position.y = 0.08;
      root.add(saucer);
      var cup = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.52, 0.92, 36), bodyMat);
      cup.position.y = 0.58;
      root.add(cup);
      var crema = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.05, 36), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.35 }));
      crema.position.y = 1.02;
      root.add(crema);
      var handle = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 14, 32, Math.PI), bodyMat);
      handle.rotation.z = -Math.PI / 2;
      handle.position.set(0.68, 0.62, 0);
      root.add(handle);
      var halo = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.02, 10, 32), glowMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 1.42;
      root.add(halo);
    } else if (k === "sneaker" || k === "shoe") {
      var sole = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 0.85), glowMat);
      sole.position.y = 0.22;
      root.add(sole);
      var upper = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.55, 0.76), bodyMat);
      upper.position.set(-0.08, 0.56, 0);
      root.add(upper);
      var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.55, 24), darkMat);
      collar.position.set(-0.55, 0.92, 0);
      root.add(collar);
    } else {
      // globe / abstract-orb (default for SaaS, AI, Crypto, Logistics)
      var sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 2), bodyMat);
      sphere.position.y = 1.05;
      root.add(sphere);
      var wire = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.16, 1),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(accentHex || "#00E5FF"), wireframe: true, transparent: true, opacity: 0.45 })
      );
      wire.position.y = 1.05;
      root.add(wire);
      var ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.025, 12, 64), glowMat);
      ring1.position.y = 1.05;
      ring1.rotation.x = 1.15;
      root.add(ring1);
    }

    return { root: root, colorTargets: colorTargets };
  }

  function mount3DStudio(el) {
    if (el.dataset.vrm3dMounted) return;
    el.dataset.vrm3dMounted = "1";

    var modelKind = el.getAttribute("data-vrm-3d") || "globe";
    var primary = el.getAttribute("data-color") || "#00E5FF";
    var accent = el.getAttribute("data-accent") || "#751FFF";
    var label = el.getAttribute("data-title") || "Interactive 3D Inspector";
    var swatchesRaw = el.getAttribute("data-swatches") || (primary + ",#EAB308,#EF4444,#10B981,#F8FAFC");
    var swatches = swatchesRaw.split(",").map(function(s){ return s.trim(); }).filter(Boolean).slice(0, 5);

    el.style.position = "relative";
    if (!el.style.minHeight) el.style.minHeight = "340px";
    el.style.overflow = "hidden";
    el.style.borderRadius = el.style.borderRadius || "20px";
    el.style.background = el.style.background || "radial-gradient(circle at 50% 35%, rgba(117,31,255,0.18), rgba(7,9,15,0.96) 72%)";
    el.style.border = el.style.border || "1px solid rgba(255,255,255,0.12)";
    el.innerHTML = "";

    var canvasWrap = document.createElement("div");
    canvasWrap.style.cssText = "position:absolute;inset:0;cursor:grab;";
    el.appendChild(canvasWrap);

    var w = el.clientWidth || 520;
    var h = el.clientHeight || 360;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    var dist = 4.4;
    var rotX = 0.28;
    var rotY = 0.65;
    var autoSpin = true;
    var wireframe = false;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) {
      el.innerHTML = '<div style="padding:24px;text-align:center;color:#94a3b8;font-size:13px;">3D WebGL preview active in GPU browsers</div>';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    canvasWrap.appendChild(renderer.domElement);

    // Studio Lighting + Floor Grid
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    var keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    var rimLight = new THREE.PointLight(new THREE.Color(accent), 2.2, 16);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);
    var fillLight = new THREE.PointLight(new THREE.Color(primary), 1.4, 16);
    fillLight.position.set(3, 1.5, -4);
    scene.add(fillLight);

    var grid = new THREE.GridHelper(10, 18, new THREE.Color(primary), 0x1e293b);
    grid.position.y = -0.02;
    grid.material.opacity = 0.25;
    grid.material.transparent = true;
    scene.add(grid);

    var built = buildProceduralModel(modelKind, primary, accent);
    scene.add(built.root);

    // HUD Overlay: Top badge + Bottom interactive 3D inspector controls
    var topBadge = document.createElement("div");
    topBadge.style.cssText = "position:absolute;top:12px;left:12px;right:12px;display:flex;justify-content:space-between;align-items:center;pointer-events:none;font:600 11px/1 'JetBrains Mono',monospace;color:#e2e8f0;";
    topBadge.innerHTML = '<span style="background:rgba(8,10,18,0.75);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.14);padding:6px 10px;border-radius:999px;">✦ 3D INSPECTOR · ' + label.replace(/</g, "") + '</span><span style="background:rgba(0,229,255,0.14);border:1px solid rgba(0,229,255,0.35);color:#00e5ff;padding:5px 9px;border-radius:999px;">DRAG 360°</span>';
    el.appendChild(topBadge);

    var controls = document.createElement("div");
    controls.style.cssText = "position:absolute;bottom:12px;left:12px;right:12px;display:flex;flex-wrap:wrap;gap:6px;justify-content:space-between;align-items:center;z-index:5;";

    var leftBtns = document.createElement("div");
    leftBtns.style.cssText = "display:flex;flex-wrap:wrap;gap:5px;";

    function makeBtn(txt, onClick) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = txt;
      b.style.cssText = "background:rgba(8,10,18,0.82);color:#e2e8f0;border:1px solid rgba(255,255,255,0.16);backdrop-filter:blur(10px);padding:5px 10px;border-radius:999px;font:600 10.5px/1 'Plus Jakarta Sans',sans-serif;cursor:pointer;";
      b.onclick = onClick;
      return b;
    }

    var spinBtn = makeBtn("Spin: ON", function(){
      autoSpin = !autoSpin;
      spinBtn.textContent = autoSpin ? "Spin: ON" : "Spin: OFF";
    });
    var wireBtn = makeBtn("X-Ray Mesh", function(){
      wireframe = !wireframe;
      built.root.traverse(function(obj){
        if (obj.isMesh && obj.material && "wireframe" in obj.material) {
          obj.material.wireframe = wireframe;
        }
      });
      wireBtn.style.borderColor = wireframe ? "#00E5FF" : "rgba(255,255,255,0.16)";
      wireBtn.style.color = wireframe ? "#00E5FF" : "#e2e8f0";
    });
    var zoomInBtn = makeBtn("+", function(){ dist = Math.max(2.4, dist - 0.5); });
    var zoomOutBtn = makeBtn("-", function(){ dist = Math.min(7.5, dist + 0.5); });
    var resetBtn = makeBtn("Reset", function(){ dist = 4.4; rotX = 0.28; rotY = 0.65; });

    leftBtns.appendChild(spinBtn);
    leftBtns.appendChild(wireBtn);
    leftBtns.appendChild(zoomInBtn);
    leftBtns.appendChild(zoomOutBtn);
    leftBtns.appendChild(resetBtn);
    controls.appendChild(leftBtns);

    var swatchWrap = document.createElement("div");
    swatchWrap.style.cssText = "display:flex;gap:5px;background:rgba(8,10,18,0.82);border:1px solid rgba(255,255,255,0.14);padding:4px 7px;border-radius:999px;";
    swatches.forEach(function(hex){
      var s = document.createElement("button");
      s.type = "button";
      s.title = "Color " + hex;
      s.style.cssText = "width:15px;height:15px;border-radius:50%;border:1.5px solid rgba(255,255,255,0.6);cursor:pointer;background:" + hex + ";padding:0;";
      s.onclick = function(){
        built.colorTargets.forEach(function(mat){ mat.color.set(hex); });
      };
      swatchWrap.appendChild(s);
    });
    controls.appendChild(swatchWrap);
    el.appendChild(controls);

    // Smooth Pointer Drag Orbit + Wheel Zoom
    var dragging = false;
    var lastX = 0, lastY = 0;
    canvasWrap.addEventListener("pointerdown", function(e){
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvasWrap.style.cursor = "grabbing";
      if (canvasWrap.setPointerCapture) canvasWrap.setPointerCapture(e.pointerId);
    });
    canvasWrap.addEventListener("pointermove", function(e){
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.011;
      rotX = Math.max(-0.35, Math.min(1.25, rotX + (e.clientY - lastY) * 0.009));
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener("pointerup", function(){
      dragging = false;
      canvasWrap.style.cursor = "grab";
    });
    canvasWrap.addEventListener("wheel", function(e){
      e.preventDefault();
      dist = Math.max(2.4, Math.min(7.5, dist + e.deltaY * 0.003));
    }, { passive: false });

    function onResize(){
      var nw = el.clientWidth || 520;
      var nh = el.clientHeight || 360;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    }
    window.addEventListener("resize", onResize);

    function animate(){
      requestAnimationFrame(animate);
      if (autoSpin && !dragging) rotY += 0.006;
      camera.position.x = Math.sin(rotY) * Math.cos(rotX) * dist;
      camera.position.y = Math.sin(rotX) * dist + 0.85;
      camera.position.z = Math.cos(rotY) * Math.cos(rotX) * dist;
      camera.lookAt(0, 0.72, 0);
      renderer.render(scene, camera);
    }
    animate();
  }

    window.VRMania3D = { mount: mount3DStudio };
    document.querySelectorAll("[data-vrm-3d]").forEach(mount3DStudio);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot3D);
  } else {
    boot3D();
  }
})();
</script>`;
