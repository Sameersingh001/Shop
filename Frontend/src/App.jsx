import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

export default function App() {
  const [activeForm, setActiveForm] = useState(null);
  const [formData, setFormData] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [show3D, setShow3D] = useState(true);
  const mountRef = useRef(null);
  const sceneRef = useRef(null);

  // Three.js Setup
  useEffect(() => {
    if (!mountRef.current || !show3D) return;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f0ff);
    
    // Camera
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(5, 3, 8);
    camera.lookAt(0, 1, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x404060);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(2, 5, 3);
    dirLight.castShadow = true;
    dirLight.receiveShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    const d = 10;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 15;
    scene.add(dirLight);

    const backLight = new THREE.PointLight(0x4466ff, 0.5);
    backLight.position.set(-2, 1, -3);
    scene.add(backLight);

    // Ground
    const groundGeometry = new THREE.CircleGeometry(8, 32);
    const groundMaterial = new THREE.MeshStandardMaterial({ color: 0xe0d0ff, roughness: 0.3, metalness: 0.1 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);

    // Grid helper
    const gridHelper = new THREE.GridHelper(10, 20, 0xaa88ff, 0xccbbff);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    // Create 3D Objects - Shopping theme
    // Shopping bags
    const bagMat = new THREE.MeshStandardMaterial({ color: 0xff6b6b, emissive: 0x220000 });
    const bagMat2 = new THREE.MeshStandardMaterial({ color: 0x4ecdc4, emissive: 0x002222 });
    
    const bag1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1, 0.5), bagMat);
    bag1.position.set(-1.5, 0.5, -1);
    bag1.castShadow = true;
    bag1.receiveShadow = true;
    scene.add(bag1);
    
    const handle1 = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 16, 32, Math.PI), bagMat);
    handle1.rotation.x = Math.PI / 2;
    handle1.rotation.z = Math.PI / 2;
    handle1.position.set(-1.5, 1.1, -1);
    handle1.castShadow = true;
    scene.add(handle1);

    const bag2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.5), bagMat2);
    bag2.position.set(1.5, 0.6, 1);
    bag2.castShadow = true;
    bag2.receiveShadow = true;
    scene.add(bag2);
    
    const handle2 = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 16, 32, Math.PI), bagMat2);
    handle2.rotation.x = Math.PI / 2;
    handle2.rotation.z = Math.PI / 2;
    handle2.position.set(1.5, 1.3, 1);
    handle2.castShadow = true;
    scene.add(handle2);

    // Grocery items
    const appleMat = new THREE.MeshStandardMaterial({ color: 0xff3333 });
    const apple = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16), appleMat);
    apple.position.set(-2, 0.3, 1.5);
    apple.castShadow = true;
    apple.receiveShadow = true;
    scene.add(apple);
    
    const appleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1), 0x654321);
    appleStem.position.set(-2, 0.55, 1.5);
    appleStem.castShadow = true;
    scene.add(appleStem);

    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xffaa33 });
    const orange = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16), orangeMat);
    orange.position.set(-1.2, 0.28, 1.8);
    orange.castShadow = true;
    orange.receiveShadow = true;
    scene.add(orange);

    // Medicine box
    const medMat = new THREE.MeshStandardMaterial({ color: 0x88ccff });
    const medBox = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.4), medMat);
    medBox.position.set(2, 0.1, -1.2);
    medBox.castShadow = true;
    medBox.receiveShadow = true;
    scene.add(medBox);
    
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), 0xff5555);
    cross.position.set(2, 0.25, -1.2);
    cross.castShadow = true;
    scene.add(cross);

    // Bread (bakery)
    const breadMat = new THREE.MeshStandardMaterial({ color: 0xd2691e });
    const bread = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.4), breadMat);
    bread.position.set(-0.5, 0.15, -1.8);
    bread.castShadow = true;
    bread.receiveShadow = true;
    scene.add(bread);

    // Delivery bike (simplified)
    const bikeBody = new THREE.Mesh(new THREE.BoxGeometry(1, 0.4, 0.6), 0x333333);
    bikeBody.position.set(0.5, 0.2, -1);
    bikeBody.castShadow = true;
    bikeBody.receiveShadow = true;
    scene.add(bikeBody);
    
    const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const wheel1 = new THREE.Mesh(wheelGeo, wheelMat);
    wheel1.rotation.z = Math.PI / 2;
    wheel1.position.set(0, 0.1, -1.3);
    wheel1.castShadow = true;
    scene.add(wheel1);
    
    const wheel2 = new THREE.Mesh(wheelGeo, wheelMat);
    wheel2.rotation.z = Math.PI / 2;
    wheel2.position.set(1, 0.1, -0.7);
    wheel2.castShadow = true;
    scene.add(wheel2);

    // Floating particles (shopping theme)
    const particleCount = 30;
    const particles = new THREE.BufferGeometry();
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      posArray[i*3] = (Math.random() - 0.5) * 8;
      posArray[i*3+1] = Math.random() * 4;
      posArray[i*3+2] = (Math.random() - 0.5) * 8;
    }
    particles.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particleMat = new THREE.PointsMaterial({ color: 0xffaa88, size: 0.1, transparent: true, opacity: 0.6 });
    const particleSystem = new THREE.Points(particles, particleMat);
    scene.add(particleSystem);

    sceneRef.current = { scene, camera, renderer, controls: null };

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.5;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI / 3;
    controls.minDistance = 5;
    controls.maxDistance = 12;
    sceneRef.current.controls = controls;

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      
      // Gentle floating animation for objects
      const time = Date.now() * 0.001;
      apple.position.y = 0.3 + Math.sin(time * 2) * 0.1;
      orange.position.y = 0.28 + Math.sin(time * 2.5) * 0.1;
      bag1.rotation.y += 0.005;
      bag2.rotation.y -= 0.005;
      
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [show3D]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      const key = name;
      const current = formData[key] || [];
      if (checked) {
        setFormData({ ...formData, [key]: [...current, value] });
      } else {
        setFormData({ ...formData, [key]: current.filter((v) => v !== value) });
      }
    } else if (type === "radio") {
      setFormData({ ...formData, [name]: value });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      formType: activeForm,
      ...formData,
      submittedAt: new Date().toISOString(),
    };
    try {
      // Replace with your actual endpoint
      await axios.post("https://your-api-endpoint.com/validate", payload);
      setSubmitted(true);
      setTimeout(() => {
        setActiveForm(null);
        setFormData({});
        setSubmitted(false);
      }, 2000);
    } catch (error) {
      alert("Submission failed. Check console.");
      console.error(error);
    }
  };

  const closeForm = () => {
    setActiveForm(null);
    setFormData({});
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden font-sans">
      {/* Three.js Canvas Container */}
      <div 
        ref={mountRef} 
        className="fixed top-0 left-0 w-full h-full -z-10"
        style={{ pointerEvents: 'none' }}
      />
      
      {/* Content overlay */}
      <div className="relative z-10 min-h-screen bg-transparent backdrop-blur-[2px]">
        {/* Hero & CTA */}
        <section className="pt-28 pb-16 px-4 max-w-6xl mx-auto text-center">
          <div className="animate-fadeInDown">
            <h1 className="text-6xl md:text-7xl font-extrabold mb-4">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
                Order Anything
              </span>
              <br />
              <span className="text-4xl md:text-5xl text-gray-800">From Shops Near You</span>
            </h1>
          </div>
          
          <div className="animate-fadeInUp animation-delay-300">
            <p className="text-2xl md:text-3xl text-gray-700 font-medium mb-4 bg-white/80 backdrop-blur-sm inline-block px-8 py-3 rounded-full shadow-lg">
              🛒 Groceries · Food · Medicines · Bakery · Stationery
            </p>
            <p className="text-xl text-indigo-700 font-semibold mb-10">
              Fast delivery from shops within <span className="underline decoration-wavy decoration-indigo-400">1–3 km</span>
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-6 animate-fadeInUp animation-delay-600">
            <button
              onClick={() => setActiveForm("customer")}
              className="group relative bg-white/90 hover:bg-indigo-600 text-indigo-600 hover:text-white border-2 border-indigo-600 font-semibold py-5 px-10 rounded-2xl shadow-2xl transition-all duration-300 transform hover:scale-110 hover:rotate-1 flex items-center gap-3 text-xl backdrop-blur-sm"
            >
              <span className="text-3xl group-hover:animate-bounce">🛒</span> I am a Customer
              <span className="absolute -top-2 -right-2 bg-pink-500 text-white text-xs px-2 py-1 rounded-full animate-pulse">NEW</span>
            </button>
            <button
              onClick={() => setActiveForm("shop")}
              className="group relative bg-white/90 hover:bg-purple-600 text-purple-600 hover:text-white border-2 border-purple-600 font-semibold py-5 px-10 rounded-2xl shadow-2xl transition-all duration-300 transform hover:scale-110 hover:-rotate-1 flex items-center gap-3 text-xl backdrop-blur-sm"
            >
              <span className="text-3xl group-hover:animate-bounce">🏪</span> I am a Shop Owner
            </button>
            <button
              onClick={() => setActiveForm("delivery")}
              className="group relative bg-white/90 hover:bg-emerald-600 text-emerald-600 hover:text-white border-2 border-emerald-600 font-semibold py-5 px-10 rounded-2xl shadow-2xl transition-all duration-300 transform hover:scale-110 hover:rotate-1 flex items-center gap-3 text-xl backdrop-blur-sm"
            >
              <span className="text-3xl group-hover:animate-bounce">🚴</span> Delivery Partner
            </button>
          </div>

          {/* floating badges */}
          <div className="mt-16 flex flex-wrap justify-center gap-4 animate-fadeIn animation-delay-1000">
            <span className="bg-indigo-100/90 text-indigo-800 text-sm font-medium px-6 py-3 rounded-full inline-flex items-center gap-2 shadow-lg backdrop-blur-sm">
              <i className="fas fa-store-alt animate-pulse"></i> 50+ shops ready
            </span>
            <span className="bg-purple-100/90 text-purple-800 text-sm font-medium px-6 py-3 rounded-full inline-flex items-center gap-2 shadow-lg backdrop-blur-sm">
              <i className="fas fa-truck animate-bounce"></i> 3km radius
            </span>
            <span className="bg-pink-100/90 text-pink-800 text-sm font-medium px-6 py-3 rounded-full inline-flex items-center gap-2 shadow-lg backdrop-blur-sm">
              <i className="fas fa-gift"></i> zero commission launch
            </span>
          </div>

          {/* Scroll indicator */}
          <div className="mt-20 animate-bounce">
            <div className="w-6 h-10 border-2 border-indigo-400 rounded-full mx-auto flex justify-center">
              <div className="w-1 h-3 bg-indigo-500 rounded-full mt-2 animate-pulse"></div>
            </div>
          </div>
        </section>

        {/* Modal / Form overlay */}
        {activeForm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn">
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto relative animate-slideUp">
              {/* close button */}
              <button
                onClick={closeForm}
                className="absolute top-5 right-5 text-gray-400 hover:text-gray-700 bg-gray-200/80 hover:bg-gray-300 rounded-full p-3 transition-all hover:rotate-90 z-10"
              >
                <i className="fas fa-times text-xl"></i>
              </button>

              {submitted ? (
                <div className="flex flex-col items-center justify-center py-20 px-4 animate-scaleIn">
                  <div className="bg-green-100 text-green-700 rounded-full p-8 mb-6 animate-bounce">
                    <i className="fas fa-check-circle text-6xl"></i>
                  </div>
                  <h3 className="text-3xl font-bold text-gray-800">Thank you!</h3>
                  <p className="text-gray-600 mt-2 text-lg">Your response has been recorded.</p>
                </div>
              ) : (
                <>
                  {/* header based on activeForm */}
                  <div className={`px-8 py-6 rounded-t-3xl ${
                    activeForm === "customer" ? "bg-gradient-to-r from-indigo-100 to-purple-100" :
                    activeForm === "shop" ? "bg-gradient-to-r from-purple-100 to-pink-100" :
                    "bg-gradient-to-r from-emerald-100 to-teal-100"
                  }`}>
                    <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                      {activeForm === "customer" && "🛒 Customer interest"}
                      {activeForm === "shop" && "🏪 Shop partner"}
                      {activeForm === "delivery" && "🚴 Delivery rider"}
                    </h2>
                    <p className="text-gray-600 mt-1">Help us shape the service — it takes 2 minutes.</p>
                  </div>

                  <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    {/* ---------- CUSTOMER FORM ---------- */}
                    {activeForm === "customer" && (
                      <>
                        <div className="space-y-5">
                          <h3 className="text-lg font-semibold border-b pb-2 flex items-center gap-2">
                            <i className="fas fa-user-circle text-indigo-500"></i> Basic details
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" name="fullName" placeholder="Full name" required className="input-field" onChange={handleInputChange} />
                            <input type="tel" name="phone" placeholder="Phone number" required className="input-field" onChange={handleInputChange} />
                            <input type="text" name="city" placeholder="City / Area" required className="input-field" onChange={handleInputChange} />
                            <input type="text" name="pincode" placeholder="Pincode" required className="input-field" onChange={handleInputChange} />
                          </div>

                          <div>
                            <label className="block font-medium mb-2">Would you use an app that delivers from nearby shops (1–3 km)?</label>
                            <div className="flex flex-wrap gap-6">
                              {["Yes", "Maybe", "No"].map(opt => (
                                <label key={opt} className="flex items-center gap-2 cursor-pointer hover:text-indigo-600">
                                  <input type="radio" name="usageInterest" value={opt} required onChange={handleInputChange} className="accent-indigo-500" /> {opt}
                                </label>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block font-medium mb-2">What would you order most? (select all that apply)</label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                              {["Groceries","Food","Medicines","Bakery","Fruits & Vegetables","Stationery","Other"].map(item => (
                                <label key={item} className="flex items-center gap-2 cursor-pointer hover:text-indigo-600">
                                  <input type="checkbox" name="orderCategories" value={item} onChange={handleInputChange} className="accent-indigo-500" /> {item}
                                </label>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block font-medium mb-2">How often would you use it?</label>
                            <select name="frequency" required className="input-field" onChange={handleInputChange}>
                              <option value="">Select</option>
                              <option>Daily</option>
                              <option>2–3 times a week</option>
                              <option>Once a week</option>
                              <option>Occasionally</option>
                            </select>
                          </div>

                          <div>
                            <label className="block font-medium mb-2">Expected delivery time</label>
                            <select name="deliveryTime" required className="input-field" onChange={handleInputChange}>
                              <option value="">Select</option>
                              <option>10–15 minutes</option>
                              <option>20–30 minutes</option>
                              <option>30–45 minutes</option>
                            </select>
                          </div>

                          <div>
                            <label className="block font-medium mb-2">Acceptable delivery fee (₹)</label>
                            <div className="flex flex-wrap gap-4">
                              {["10","20","30","40+"].map(fee => (
                                <label key={fee} className="flex items-center gap-1 cursor-pointer hover:text-indigo-600">
                                  <input type="radio" name="deliveryFee" value={fee} required onChange={handleInputChange} className="accent-indigo-500" /> ₹{fee}
                                </label>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="flex items-center gap-3 cursor-pointer group">
                              <input type="checkbox" name="earlyAccess" value="yes" onChange={handleInputChange} className="accent-indigo-500 w-5 h-5" />
                              <span className="group-hover:text-indigo-600">Yes, I want early access when the service launches</span>
                            </label>
                          </div>
                        </div>
                      </>
                    )}

                    {/* ---------- SHOP OWNER FORM ---------- */}
                    {activeForm === "shop" && (
                      <>
                        <div className="space-y-5">
                          <h3 className="text-lg font-semibold border-b pb-2 flex items-center gap-2">
                            <i className="fas fa-store text-purple-500"></i> Shop details
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" name="ownerName" placeholder="Owner name" required className="input-field" onChange={handleInputChange} />
                            <input type="text" name="shopName" placeholder="Shop name" required className="input-field" onChange={handleInputChange} />
                            <input type="tel" name="phone" placeholder="Phone number" required className="input-field" onChange={handleInputChange} />
                            <input type="text" name="shopAddress" placeholder="Shop address" required className="input-field" onChange={handleInputChange} />
                            <input type="url" name="mapLink" placeholder="Google Maps link (optional)" className="input-field md:col-span-2" onChange={handleInputChange} />
                          </div>

                          <div>
                            <label className="block font-medium mb-2">Shop category</label>
                            <div className="grid grid-cols-2 gap-2">
                              {["Grocery","Medical Store","Restaurant","Bakery","Fruits & Vegetables","Stationery","Other"].map(cat => (
                                <label key={cat} className="flex items-center gap-2 cursor-pointer hover:text-purple-600">
                                  <input type="checkbox" name="shopCategory" value={cat} onChange={handleInputChange} className="accent-purple-500" /> {cat}
                                </label>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block font-medium mb-2">Do you currently sell online?</label>
                            <div className="flex gap-6">
                              {["Yes","No"].map(opt => (
                                <label key={opt} className="flex items-center gap-2 cursor-pointer hover:text-purple-600">
                                  <input type="radio" name="sellsOnline" value={opt} required onChange={handleInputChange} className="accent-purple-500" /> {opt}
                                </label>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block font-medium mb-2">Would you like to receive orders from nearby customers through our platform?</label>
                            <div className="flex gap-6">
                              {["Yes","Maybe","No"].map(opt => (
                                <label key={opt} className="flex items-center gap-2 cursor-pointer hover:text-purple-600">
                                  <input type="radio" name="joinInterest" value={opt} required onChange={handleInputChange} className="accent-purple-500" /> {opt}
                                </label>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block font-medium mb-2">How many orders do you receive daily? (approx)</label>
                            <input type="number" name="dailyOrders" placeholder="e.g. 20" className="input-field" onChange={handleInputChange} />
                          </div>

                          <div>
                            <label className="block font-medium mb-2">Willing to pay commission on each order?</label>
                            <div className="flex gap-6">
                              {["Yes","No"].map(opt => (
                                <label key={opt} className="flex items-center gap-2 cursor-pointer hover:text-purple-600">
                                  <input type="radio" name="commissionAgree" value={opt} required onChange={handleInputChange} className="accent-purple-500" /> {opt}
                                </label>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block font-medium mb-2">Acceptable commission (%)</label>
                            <div className="flex gap-4">
                              {["5","10","15"].map(p => (
                                <label key={p} className="flex items-center gap-1 cursor-pointer hover:text-purple-600">
                                  <input type="radio" name="commissionPercent" value={p} onChange={handleInputChange} className="accent-purple-500" /> {p}%
                                </label>
                              ))}
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {/* ---------- DELIVERY PARTNER FORM ---------- */}
                    {activeForm === "delivery" && (
                      <>
                        <div className="space-y-5">
                          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl flex items-center gap-3 animate-pulse">
                            <i className="fas fa-id-card text-2xl"></i>
                            <span className="font-medium">Must be 18+ to deliver (required by law)</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" name="fullName" placeholder="Full name" required className="input-field" onChange={handleInputChange} />
                            <input type="tel" name="phone" placeholder="Phone number" required className="input-field" onChange={handleInputChange} />
                            <input type="number" name="age" placeholder="Age" required min="18" className="input-field" onChange={handleInputChange} />
                            <input type="text" name="address" placeholder="Address" required className="input-field md:col-span-2" onChange={handleInputChange} />
                          </div>

                          <div>
                            <label className="block font-medium mb-2">Vehicle type</label>
                            <div className="flex flex-wrap gap-4">
                              {["Bicycle","Motorcycle","Walking"].map(v => (
                                <label key={v} className="flex items-center gap-2 cursor-pointer hover:text-emerald-600">
                                  <input type="radio" name="vehicle" value={v} required onChange={handleInputChange} className="accent-emerald-500" /> {v}
                                </label>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block font-medium mb-2">Available time (select all)</label>
                            <div className="flex flex-wrap gap-4">
                              {["Morning","Afternoon","Evening","Night"].map(t => (
                                <label key={t} className="flex items-center gap-2 cursor-pointer hover:text-emerald-600">
                                  <input type="checkbox" name="availability" value={t} onChange={handleInputChange} className="accent-emerald-500" /> {t}
                                </label>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block font-medium mb-2">Would you deliver orders within 1–3 km?</label>
                            <div className="flex gap-6">
                              {["Yes","Maybe","No"].map(opt => (
                                <label key={opt} className="flex items-center gap-2 cursor-pointer hover:text-emerald-600">
                                  <input type="radio" name="deliveryInterest" value={opt} required onChange={handleInputChange} className="accent-emerald-500" /> {opt}
                                </label>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block font-medium mb-2">Expected earning per order (₹)</label>
                            <div className="flex gap-4">
                              {["10","20","30"].map(e => (
                                <label key={e} className="flex items-center gap-1 cursor-pointer hover:text-emerald-600">
                                  <input type="radio" name="expectedEarning" value={e} required onChange={handleInputChange} className="accent-emerald-500" /> ₹{e}
                                </label>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block font-medium mb-2">How many deliveries can you do daily?</label>
                            <input type="number" name="dailyCapacity" placeholder="e.g. 10" className="input-field" onChange={handleInputChange} />
                          </div>
                        </div>
                      </>
                    )}

                    {/* Submit button */}
                    <div className="pt-4">
                      <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-5 rounded-xl text-lg shadow-xl transition-all transform hover:scale-105 hover:shadow-2xl flex items-center justify-center gap-3 group"
                      >
                        <i className="fas fa-paper-plane group-hover:animate-bounce"></i> Submit & help us build
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Tailwind custom classes */}
      <style>{`
        .input-field {
          @apply w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-4 focus:ring-indigo-200 focus:border-indigo-400 outline-none transition bg-white/80 backdrop-blur-sm;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(50px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        .animate-fadeInDown {
          animation: fadeInDown 0.8s ease-out;
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.8s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.4s ease-out;
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out;
        }
        .animation-delay-300 {
          animation-delay: 0.3s;
        }
        .animation-delay-600 {
          animation-delay: 0.6s;
        }
        .animation-delay-1000 {
          animation-delay: 1s;
        }
      `}</style>
    </div>
  );
}