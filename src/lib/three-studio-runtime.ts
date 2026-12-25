/**
 * Photorealistic PBR GLB 3D Model Inspector Studio powered by Google <model-viewer>
 * Replaces low-poly procedural boxes with real high-poly PBR .glb 3D models
 * (Ferrari 458 Italia, High-Poly Sneaker, Sci-Fi VR Helmet, Luxury Velvet Chair/Sofa,
 * Fine Dining Glassware, Tech Hardware, Luxury Bottle, Astronaut) with HDR studio
 * lighting, soft contact shadows, smooth 360° orbit, camera angle presets, and live
 * PBR material paint/color switching.
 */

export const THREE_CDN_HEAD_TAG = `<script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js"></script>`;

export const THREE_STUDIO_RUNTIME_SNIPPET = `
<script>
(function(){
  var GLB_CATALOG = {
    "supercar": {
      url: "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/models/gltf/ferrari.glb",
      orbit: "42deg 74deg 4.6m",
      matFilter: "body",
      label: "Ferrari Supercar 3D"
    },
    "car": {
      url: "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/models/gltf/ferrari.glb",
      orbit: "42deg 74deg 4.6m",
      matFilter: "body",
      label: "Exotic Supercar 3D"
    },
    "sneaker": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/MaterialsVariantsShoe/glTF-Binary/MaterialsVariantsShoe.glb",
      orbit: "35deg 72deg 0.45m",
      matFilter: "",
      label: "3D Footwear Studio"
    },
    "shoe": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/MaterialsVariantsShoe/glTF-Binary/MaterialsVariantsShoe.glb",
      orbit: "35deg 72deg 0.45m",
      matFilter: "",
      label: "3D Footwear Studio"
    },
    "vr-headset": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/DamagedHelmet/glTF-Binary/DamagedHelmet.glb",
      orbit: "25deg 78deg 2.8m",
      matFilter: "",
      label: "Spatial Helmet 3D"
    },
    "vr": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/DamagedHelmet/glTF-Binary/DamagedHelmet.glb",
      orbit: "25deg 78deg 2.8m",
      matFilter: "",
      label: "Spatial Helmet 3D"
    },
    "chair": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/SheenChair/glTF-Binary/SheenChair.glb",
      orbit: "32deg 75deg 1.8m",
      matFilter: "fabric",
      label: "Designer Chair 3D"
    },
    "architecture": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/GlamVelvetSofa/glTF-Binary/GlamVelvetSofa.glb",
      orbit: "32deg 76deg 3.2m",
      matFilter: "velvet",
      label: "Luxury Interior 3D"
    },
    "sofa": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/GlamVelvetSofa/glTF-Binary/GlamVelvetSofa.glb",
      orbit: "32deg 76deg 3.2m",
      matFilter: "velvet",
      label: "Velvet Sofa 3D"
    },
    "furniture": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/SheenChair/glTF-Binary/SheenChair.glb",
      orbit: "32deg 75deg 1.8m",
      matFilter: "fabric",
      label: "Luxury Furniture 3D"
    },
    "bottle": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/WaterBottle/glTF-Binary/WaterBottle.glb",
      orbit: "28deg 78deg 0.55m",
      matFilter: "",
      label: "Product Flacon 3D"
    },
    "perfume": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/WaterBottle/glTF-Binary/WaterBottle.glb",
      orbit: "28deg 78deg 0.55m",
      matFilter: "",
      label: "Luxury Bottle 3D"
    },
    "food": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/IridescentDishWithOlives/glTF-Binary/IridescentDishWithOlives.glb",
      orbit: "35deg 62deg 0.55m",
      matFilter: "",
      label: "Culinary Glassware 3D"
    },
    "coffee": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/IridescentDishWithOlives/glTF-Binary/IridescentDishWithOlives.glb",
      orbit: "35deg 62deg 0.55m",
      matFilter: "",
      label: "Artisan Hospitality 3D"
    },
    "device": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/BoomBox/glTF-Binary/BoomBox.glb",
      orbit: "30deg 78deg 0.08m",
      matFilter: "",
      label: "Hardware Studio 3D"
    },
    "camera": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/AntiqueCamera/glTF-Binary/AntiqueCamera.glb",
      orbit: "32deg 75deg 12m",
      matFilter: "",
      label: "Precision Optics 3D"
    },
    "watch": {
      url: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/AntiqueCamera/glTF-Binary/AntiqueCamera.glb",
      orbit: "32deg 75deg 12m",
      matFilter: "",
      label: "Precision Craft 3D"
    },
    "astronaut": {
      url: "https://modelviewer.dev/shared-assets/models/Astronaut.glb",
      orbit: "20deg 80deg 3.2m",
      matFilter: "",
      label: "Future Explorer 3D"
    },
    "globe": {
      url: "https://modelviewer.dev/shared-assets/models/Astronaut.glb",
      orbit: "20deg 80deg 3.2m",
      matFilter: "",
      label: "Interactive 3D Studio"
    }
  };

  function hexToRgbaArray(hex) {
    var clean = String(hex || "#D4AF37").replace("#", "");
    if (clean.length !== 6) return [0.83, 0.69, 0.22, 1];
    return [
      parseInt(clean.slice(0, 2), 16) / 255,
      parseInt(clean.slice(2, 4), 16) / 255,
      parseInt(clean.slice(4, 6), 16) / 255,
      1
    ];
  }

  function mount3DStudio(el) {
    if (el.dataset.vrm3dMounted) return;
    el.dataset.vrm3dMounted = "1";

    var kind = String(el.getAttribute("data-vrm-3d") || "supercar").toLowerCase().trim();
    var preset = GLB_CATALOG[kind] || GLB_CATALOG["supercar"];
    var customSrc = el.getAttribute("data-glb-url");
    var modelUrl = (customSrc && customSrc.startsWith("https://")) ? customSrc : preset.url;
    var primary = el.getAttribute("data-color") || "#D4AF37";
    var label = el.getAttribute("data-title") || preset.label;
    var swatchesRaw = el.getAttribute("data-swatches") || (primary + ",#DC2626,#0EA5E9,#10B981,#18181B,#F8FAFC");
    var swatches = swatchesRaw.split(",").map(function(s){ return s.trim(); }).filter(Boolean).slice(0, 6);

    el.style.position = "relative";
    if (!el.style.minHeight) el.style.minHeight = "400px";
    el.style.overflow = "hidden";
    el.style.borderRadius = el.style.borderRadius || "22px";
    el.style.background = el.style.background || "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.09), rgba(7,9,15,0.98) 74%)";
    el.style.border = el.style.border || "1px solid rgba(255,255,255,0.12)";
    el.innerHTML = "";

    var mv = document.createElement("model-viewer");
    mv.setAttribute("src", modelUrl);
    mv.setAttribute("alt", label);
    mv.setAttribute("camera-controls", "");
    mv.setAttribute("auto-rotate", "");
    mv.setAttribute("auto-rotate-delay", "0");
    mv.setAttribute("rotation-per-second", "18deg");
    mv.setAttribute("shadow-intensity", "1.35");
    mv.setAttribute("shadow-softness", "0.85");
    mv.setAttribute("exposure", "1.15");
    mv.setAttribute("environment-image", "neutral");
    mv.setAttribute("interaction-prompt", "none");
    mv.setAttribute("camera-orbit", preset.orbit);
    mv.style.cssText = "width:100%;height:100%;min-height:400px;display:block;background:transparent;--poster-color:transparent;";
    el.appendChild(mv);

    // Loading shimmer pill until GLB finishes downloading
    var loader = document.createElement("div");
    loader.style.cssText = "position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;font:600 11px/1 'JetBrains Mono',monospace;color:#94a3b8;letter-spacing:0.08em;";
    loader.innerHTML = '<span style="background:rgba(8,10,18,0.8);border:1px solid rgba(255,255,255,0.14);padding:8px 14px;border-radius:999px;">LOADING HIGH-POLY PBR 3D MODEL...</span>';
    el.appendChild(loader);

    function applyColor(hex) {
      try {
        if (!mv.model || !mv.model.materials) return;
        var rgba = hexToRgbaArray(hex);
        var mats = mv.model.materials;
        var matched = [];
        if (preset.matFilter) {
          for (var i = 0; i < mats.length; i++) {
            var nm = String(mats[i].name || "").toLowerCase();
            if (nm.indexOf(preset.matFilter) !== -1 || nm.indexOf("paint") !== -1 || nm.indexOf("main") !== -1) {
              matched.push(mats[i]);
            }
          }
        }
        var targets = matched.length > 0 ? matched : [mats[0]];
        targets.forEach(function(m){
          if (m && m.pbrMetallicRoughness) {
            m.pbrMetallicRoughness.setBaseColorFactor(rgba);
          }
        });
      } catch (e) {}
    }

    mv.addEventListener("load", function(){
      if (loader.parentNode) loader.parentNode.removeChild(loader);
      if (preset.matFilter && primary) {
        applyColor(primary);
      }
    });

    // Top Studio HUD
    var topHud = document.createElement("div");
    topHud.style.cssText = "position:absolute;top:12px;left:12px;right:12px;display:flex;justify-content:space-between;align-items:center;pointer-events:none;font:600 10.5px/1 'JetBrains Mono',monospace;color:#f8fafc;z-index:4;";
    topHud.innerHTML = '<span style="background:rgba(8,10,18,0.78);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.14);padding:6px 11px;border-radius:999px;">✦ HIGH-POLY PBR 3D · ' + label.replace(/</g, "") + '</span><span style="background:rgba(0,229,255,0.14);border:1px solid rgba(0,229,255,0.35);color:#00e5ff;padding:5px 10px;border-radius:999px;">DRAG 360° · SCROLL ZOOM</span>';
    el.appendChild(topHud);

    // Bottom Interactive Inspector Bar
    var bar = document.createElement("div");
    bar.style.cssText = "position:absolute;bottom:12px;left:12px;right:12px;display:flex;flex-wrap:wrap;gap:6px;justify-content:space-between;align-items:center;z-index:5;";

    var leftBtns = document.createElement("div");
    leftBtns.style.cssText = "display:flex;flex-wrap:wrap;gap:5px;";

    function mkBtn(txt, fn) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = txt;
      b.style.cssText = "background:rgba(8,10,18,0.82);color:#e2e8f0;border:1px solid rgba(255,255,255,0.16);backdrop-filter:blur(10px);padding:6px 10px;border-radius:999px;font:600 10.5px/1 'Plus Jakarta Sans',sans-serif;cursor:pointer;transition:border-color .15s,color .15s;";
      b.onclick = fn;
      return b;
    }

    var spinning = true;
    var spinBtn = mkBtn("Auto-Spin: ON", function(){
      spinning = !spinning;
      if (spinning) mv.setAttribute("auto-rotate", "");
      else mv.removeAttribute("auto-rotate");
      spinBtn.textContent = spinning ? "Auto-Spin: ON" : "Auto-Spin: OFF";
    });
    var frontBtn = mkBtn("3/4 View", function(){ mv.cameraOrbit = preset.orbit; });
    var sideBtn = mkBtn("Side", function(){ mv.cameraOrbit = "90deg 78deg auto"; });
    var topBtn = mkBtn("Top", function(){ mv.cameraOrbit = "0deg 22deg auto"; });

    var bright = false;
    var lightBtn = mkBtn("Studio Light", function(){
      bright = !bright;
      mv.setAttribute("exposure", bright ? "1.65" : "1.15");
      lightBtn.style.borderColor = bright ? "#00E5FF" : "rgba(255,255,255,0.16)";
      lightBtn.style.color = bright ? "#00E5FF" : "#e2e8f0";
    });

    leftBtns.appendChild(spinBtn);
    leftBtns.appendChild(frontBtn);
    leftBtns.appendChild(sideBtn);
    leftBtns.appendChild(topBtn);
    leftBtns.appendChild(lightBtn);
    bar.appendChild(leftBtns);

    var swWrap = document.createElement("div");
    swWrap.style.cssText = "display:flex;align-items:center;gap:5px;background:rgba(8,10,18,0.82);border:1px solid rgba(255,255,255,0.15);padding:4px 8px;border-radius:999px;backdrop-filter:blur(10px);";
    swatches.forEach(function(hex){
      var s = document.createElement("button");
      s.type = "button";
      s.title = "Paint " + hex;
      s.style.cssText = "width:16px;height:16px;border-radius:50%;border:1.5px solid rgba(255,255,255,0.65);cursor:pointer;background:" + hex + ";padding:0;";
      s.onclick = function(){ applyColor(hex); };
      swWrap.appendChild(s);
    });
    bar.appendChild(swWrap);
    el.appendChild(bar);
  }

  function boot3D() {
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
