import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const contenedor = document.getElementById('escena');

if (contenedor) {
  iniciar(contenedor);
}

function leerRegalos() {
  const datos = document.getElementById('datos-regalos');
  if (!datos) return [];
  try {
    const lista = JSON.parse(datos.textContent || '[]');
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

function generadorAleatorio(semilla) {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado * 1664525 + 1013904223) >>> 0;
    return estado / 4294967296;
  };
}

function crearEstrella() {
  const forma = new THREE.Shape();
  const puntas = 5;
  const exterior = 0.44;
  const interior = 0.18;

  for (let i = 0; i < puntas * 2; i += 1) {
    const radio = i % 2 === 0 ? exterior : interior;
    const angulo = (i / (puntas * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(angulo) * radio;
    const y = Math.sin(angulo) * radio;
    if (i === 0) forma.moveTo(x, y);
    else forma.lineTo(x, y);
  }
  forma.closePath();

  const geometria = new THREE.ExtrudeGeometry(forma, {
    depth: 0.12,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.03,
    bevelSegments: 2,
  });
  geometria.center();

  const material = new THREE.MeshStandardMaterial({
    color: 0xf2c14e,
    emissive: 0x8a6414,
    emissiveIntensity: 0.7,
    metalness: 0.6,
    roughness: 0.3,
  });

  return new THREE.Mesh(geometria, material);
}

function materialRemate() {
  return new THREE.MeshStandardMaterial({
    color: 0xf2c14e,
    emissive: 0x8a6414,
    emissiveIntensity: 0.7,
    metalness: 0.6,
    roughness: 0.3,
  });
}

function crearRombo() {
  const rombo = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.34, 0),
    materialRemate()
  );
  rombo.scale.y = 1.35;
  return rombo;
}

function crearCorazon() {
  const forma = new THREE.Shape();

  for (let i = 0; i <= 64; i += 1) {
    const t = (i / 64) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3 * 0.022;
    const y =
      (13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)) *
      0.022;
    if (i === 0) forma.moveTo(x, y);
    else forma.lineTo(x, y);
  }
  forma.closePath();

  const geometria = new THREE.ExtrudeGeometry(forma, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.03,
    bevelSegments: 2,
  });
  geometria.center();

  return new THREE.Mesh(geometria, materialRemate());
}

function iniciar(raiz) {
  const avisoCarga = raiz.querySelector('.cargando-3d');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    if (avisoCarga) {
      avisoCarga.textContent =
        'Tu navegador no puede mostrar el árbol en 3D, pero los regalos siguen abajo.';
    }
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(raiz.clientWidth, raiz.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  raiz.appendChild(renderer.domElement);
  if (avisoCarga) avisoCarga.remove();

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(
    38,
    raiz.clientWidth / raiz.clientHeight,
    0.1,
    100
  );
  camara.position.set(0, 4.6, 12.8);

  const esDemo = raiz.dataset.demo === 'true';

  const sinMovimiento = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const controles = new OrbitControls(camara, renderer.domElement);
  controles.target.set(0, 2.8, 0);
  controles.enablePan = false;
  controles.enableDamping = true;
  controles.dampingFactor = 0.06;
  controles.minDistance = 7.5;
  controles.maxDistance = 20;
  controles.minPolarAngle = Math.PI * 0.18;
  controles.maxPolarAngle = Math.PI * 0.52;
  controles.autoRotate = !sinMovimiento;
  controles.autoRotateSpeed = esDemo ? 0.7 : 0.9;

  if (esDemo) {
    camara.position.set(0, 4.1, 11);
  }

  // Empezamos en la distancia máxima: así se ve el árbol completo.
  const direccionInicial = camara.position
    .clone()
    .sub(controles.target)
    .normalize();
  camara.position
    .copy(controles.target)
    .addScaledVector(direccionInicial, controles.maxDistance);

  controles.update();

  const look = {
    color: raiz.dataset.color || 'pino',
    remate: raiz.dataset.remate || 'estrella',
    luces: raiz.dataset.luces || 'calidas',
    adornos: raiz.dataset.adornos || 'clasicos',
    suelo: raiz.dataset.suelo || 'nieve',
  };

  // Luces ------------------------------------------------------
  escena.add(new THREE.HemisphereLight(0xbfd6c6, 0x0a1510, 1.1));

  const luzPrincipal = new THREE.DirectionalLight(0xfff1d6, 2.3);
  luzPrincipal.position.set(5, 9, 6);
  luzPrincipal.castShadow = true;
  luzPrincipal.shadow.mapSize.set(1024, 1024);
  luzPrincipal.shadow.camera.near = 1;
  luzPrincipal.shadow.camera.far = 30;
  luzPrincipal.shadow.camera.left = -7;
  luzPrincipal.shadow.camera.right = 7;
  luzPrincipal.shadow.camera.top = 9;
  luzPrincipal.shadow.camera.bottom = -3;
  luzPrincipal.shadow.bias = -0.001;
  escena.add(luzPrincipal);

  const grupoLuces = new THREE.Group();
  escena.add(grupoLuces);

  let luzEstrella = null;
  let lucesExtra = [];
  let bombillas = [];

  const COLORES_BULBO = [0xff4d4d, 0xffd166, 0x51cf66, 0x4dabf7, 0xf8f9fa];

  // Suelo -------------------------------------------------------
  let grupoSuelo = null;

  // Árbol -------------------------------------------------------
  const arbol = new THREE.Group();
  escena.add(arbol);

  const tronco = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.4, 5.3, 16),
    new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.98 })
  );
  tronco.position.y = 2.65;
  tronco.castShadow = true;
  arbol.add(tronco);

  const grupoFollaje = new THREE.Group();
  const grupoAdornos = new THREE.Group();
  const grupoRemate = new THREE.Group();
  arbol.add(grupoFollaje);
  arbol.add(grupoAdornos);
  arbol.add(grupoRemate);

  let remate = null;

  const PALETAS = {
    pino: [0x0b3a22, 0x10502c, 0x16653a, 0x1d7a46, 0x0e4428],
    salvia: [0x3d4f43, 0x4b5f51, 0x5a7161, 0x6b8573, 0x435548],
    tinta: [0x16283b, 0x1e354d, 0x264560, 0x2f5575, 0x1a3046],
    lacre: [0x4e1c1c, 0x642424, 0x7a2e2e, 0x8f3838, 0x571f1f],
    nevado: [0x7c8d83, 0x8f9f95, 0xa2b2a7, 0xb5c4b9, 0x86978c],
  };

  // Silueta del árbol de ramas.
  const RAMAS = {
    base: 1.1,
    tope: 5.5,
    radioBase: 2.3,
    radioPunta: 0.25,
  };

  function radioRamas(progreso) {
    return (
      RAMAS.radioBase * (1 - Math.pow(progreso, 0.92)) + RAMAS.radioPunta
    );
  }

  function limpiarGrupo(grupo) {
    for (let i = grupo.children.length - 1; i >= 0; i -= 1) {
      const hijo = grupo.children[i];
      grupo.remove(hijo);
      hijo.traverse((objeto) => {
        if (objeto.geometry) objeto.geometry.dispose();
        if (!objeto.material) return;
        const materiales = Array.isArray(objeto.material)
          ? objeto.material
          : [objeto.material];
        materiales.forEach((material) => material.dispose());
      });
    }
  }

  function limpiarSuelo() {
    if (!grupoSuelo) return;
    escena.remove(grupoSuelo);
    limpiarGrupo(grupoSuelo);
    grupoSuelo = null;
  }

  function crearFollaje() {
    limpiarGrupo(grupoFollaje);

    const paleta = PALETAS[look.color] || PALETAS.pino;
    const aleatorio = generadorAleatorio(20261225);

    // Ramita en forma de aguja, orientada hacia fuera.
    const geoRama = new THREE.ConeGeometry(0.14, 0.85, 5);
    geoRama.translate(0, 0.42, 0);
    geoRama.rotateX(Math.PI / 2);

    const matRama = new THREE.MeshStandardMaterial({
      color: 0xffffff, // el color real va por instancia
      roughness: 0.85,
      metalness: 0.05,
    });

    const niveles = 22;
    const ramas = [];
    const nieveRamas = [];

    for (let nivel = 0; nivel < niveles; nivel += 1) {
      const progreso = nivel / (niveles - 1);
      const yBase = RAMAS.base + progreso * (RAMAS.tope - RAMAS.base);
      const radio = radioRamas(progreso);
      const cantidadRamas = Math.max(
        5,
        Math.round(16 * (1 - progreso * 0.65))
      );

      for (let rama = 0; rama < cantidadRamas; rama += 1) {
        const angulo =
          (rama / cantidadRamas) * Math.PI * 2 +
          nivel * 0.45 +
          (aleatorio() - 0.5) * 0.25;
        const caida = (1 - progreso) * 0.35 - 0.15;
        const subRamas = Math.max(2, Math.round(radio * 3.2));

        for (let sub = 0; sub < subRamas; sub += 1) {
          const subProgreso = sub / (subRamas - 1);
          const distancia = subProgreso * radio * 0.85;
          const bx = Math.sin(angulo) * distancia;
          const bz = Math.cos(angulo) * distancia;
          const by =
            yBase -
            Math.sin(caida) * distancia +
            (aleatorio() - 0.5) * 0.12;

          for (const desvio of [-0.45, 0, 0.45]) {
            const largo =
              (0.55 + aleatorio() * 0.45) *
              (1 - progreso * 0.4) *
              (1 - subProgreso * 0.25);
            const grosor = 0.7 + aleatorio() * 0.45;

            ramas.push({
              pos: new THREE.Vector3(bx, by, bz),
              rotY: angulo + desvio + (aleatorio() - 0.5) * 0.25,
              rotX: caida + (aleatorio() - 0.5) * 0.3,
              escala: new THREE.Vector3(grosor, grosor, largo),
              color: new THREE.Color(
                paleta[Math.floor(aleatorio() * paleta.length)]
              ),
            });

            if (subProgreso > 0.65 && aleatorio() > 0.68) {
              nieveRamas.push({
                pos: new THREE.Vector3(bx, by + 0.08, bz),
                rotY: angulo + desvio,
                rotX: caida * 0.8,
                escala: new THREE.Vector3(
                  grosor * 0.7,
                  grosor * 0.35,
                  largo * 0.55
                ),
              });
            }
          }
        }
      }
    }

    const dummy = new THREE.Object3D();

    const instanciadas = new THREE.InstancedMesh(
      geoRama,
      matRama,
      ramas.length
    );
    instanciadas.castShadow = true;
    instanciadas.receiveShadow = true;

    ramas.forEach((dato, indice) => {
      dummy.position.copy(dato.pos);
      dummy.rotation.set(dato.rotX, dato.rotY, 0, 'YXZ');
      dummy.scale.copy(dato.escala);
      dummy.updateMatrix();
      instanciadas.setMatrixAt(indice, dummy.matrix);
      instanciadas.setColorAt(indice, dato.color);
    });
    instanciadas.instanceMatrix.needsUpdate = true;
    if (instanciadas.instanceColor) {
      instanciadas.instanceColor.needsUpdate = true;
    }
    grupoFollaje.add(instanciadas);

    // Nieve posada sobre algunas ramas exteriores.
    const matNieve = new THREE.MeshStandardMaterial({
      color: 0xf1f7ff,
      roughness: 0.9,
      metalness: 0.02,
    });
    const instanciadasNieve = new THREE.InstancedMesh(
      geoRama,
      matNieve,
      nieveRamas.length
    );

    nieveRamas.forEach((dato, indice) => {
      dummy.position.copy(dato.pos);
      dummy.rotation.set(dato.rotX, dato.rotY, 0, 'YXZ');
      dummy.scale.copy(dato.escala);
      dummy.updateMatrix();
      instanciadasNieve.setMatrixAt(indice, dummy.matrix);
    });
    instanciadasNieve.instanceMatrix.needsUpdate = true;
    grupoFollaje.add(instanciadasNieve);
  }

  function crearRemate() {
    limpiarGrupo(grupoRemate);

    let nuevo;
    if (look.remate === 'rombo') nuevo = crearRombo();
    else if (look.remate === 'corazon') nuevo = crearCorazon();
    else nuevo = crearEstrella();

    nuevo.position.y = 5.9;
    grupoRemate.add(nuevo);
    remate = nuevo;
  }

  function crearAdornos() {
    limpiarGrupo(grupoAdornos);
    if (look.adornos === 'ninguno') return;

    const aleatorio = generadorAleatorio(20261226);
    const coloresAdorno =
      look.adornos === 'dorados'
        ? [0xe9c46a, 0xf5d996, 0xf6efe1, 0xd9b45a]
        : [0xe9c46a, 0xc85151, 0xf6efe1, 0x7fb69a];

    const materialAdorno = coloresAdorno.map(
      (color) =>
        new THREE.MeshStandardMaterial({
          color,
          roughness: look.adornos === 'dorados' ? 0.18 : 0.25,
          metalness: look.adornos === 'dorados' ? 0.8 : 0.35,
          emissive: color,
          emissiveIntensity: look.luces === 'ninguna' ? 0.05 : 0.12,
        })
    );

    for (let i = 0; i < 42; i += 1) {
      const progreso = aleatorio();
      const y = RAMAS.base + progreso * (RAMAS.tope - RAMAS.base) + 0.05;
      const angulo = aleatorio() * Math.PI * 2;
      const radio = radioRamas(progreso) * (0.86 + aleatorio() * 0.14);
      const tamano = 0.065 + aleatorio() * 0.055;
      const bola = new THREE.Mesh(
        new THREE.SphereGeometry(tamano, 14, 10),
        materialAdorno[Math.floor(aleatorio() * materialAdorno.length)]
      );
      bola.position.set(
        Math.cos(angulo) * radio,
        y,
        Math.sin(angulo) * radio
      );
      bola.castShadow = true;
      grupoAdornos.add(bola);
    }
  }

  function crearLuces() {
    limpiarGrupo(grupoLuces);
    luzEstrella = null;
    lucesExtra = [];
    bombillas = [];

    if (look.luces === 'ninguna') return;

    luzEstrella = new THREE.PointLight(0xf2c14e, 24, 15, 2);
    luzEstrella.position.set(0, 5.9, 0.4);
    grupoLuces.add(luzEstrella);

    if (look.luces === 'colores') {
      [
        { color: 0xc85151, pos: [-3.2, 1.6, 2.8] },
        { color: 0x4f9e7a, pos: [3.1, 2.2, 2.2] },
        { color: 0x4f6d9e, pos: [0.4, 3.4, -3.2] },
      ].forEach(({ color, pos }) => {
        const luz = new THREE.PointLight(color, 6, 8, 2);
        luz.position.set(...pos);
        grupoLuces.add(luz);
        lucesExtra.push(luz);
      });
    } else {
      const luzCalida = new THREE.PointLight(0xc85151, 8, 11, 2);
      luzCalida.position.set(-3.4, 1.2, 3);
      grupoLuces.add(luzCalida);
      lucesExtra.push(luzCalida);
    }

    // Guirnalda de bombillas en espiral.
    const coloresCalidos = [0xffd166, 0xf5d996, 0xffe8b0];
    const geoBulbo = new THREE.SphereGeometry(0.055, 10, 8);
    const totalBulbos = 70;

    for (let i = 0; i < totalBulbos; i += 1) {
      const t = i / totalBulbos;
      const y = RAMAS.base + 0.15 + t * (RAMAS.tope - RAMAS.base - 0.3);
      const radio = radioRamas(t) * 1.02;
      const angulo = t * Math.PI * 14;
      const paleta = look.luces === 'colores' ? COLORES_BULBO : coloresCalidos;
      const color = paleta[i % paleta.length];

      // Material propio para que cada bombilla parpadee y cambie de color.
      const material = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 1.3,
        roughness: 0.25,
      });

      const bulbo = new THREE.Mesh(geoBulbo, material);
      bulbo.position.set(
        Math.cos(angulo) * radio,
        y,
        Math.sin(angulo) * radio
      );
      grupoLuces.add(bulbo);

      bombillas.push({
        material,
        fase: i * 1.3,
        velocidad: 1.8 + (i % 5) * 0.45,
        desfase: i * 0.23,
      });
    }
  }

  function crearSuelo() {
    limpiarSuelo();
    grupoSuelo = new THREE.Group();

    if (look.suelo === 'madera') {
      const disco = new THREE.Mesh(
        new THREE.CylinderGeometry(4.6, 4.6, 0.22, 64),
        new THREE.MeshStandardMaterial({
          color: 0x5a3a22,
          roughness: 0.9,
          metalness: 0.02,
        })
      );
      disco.position.y = -0.11;
      disco.receiveShadow = true;
      grupoSuelo.add(disco);
    } else if (look.suelo === 'cesped') {
      const disco = new THREE.Mesh(
        new THREE.CylinderGeometry(4.6, 4.6, 0.2, 64),
        new THREE.MeshStandardMaterial({ color: 0x2f6b3d, roughness: 1 })
      );
      disco.position.y = -0.1;
      disco.receiveShadow = true;
      grupoSuelo.add(disco);

      const aleatorio = generadorAleatorio(777);
      const geoBrizna = new THREE.ConeGeometry(0.035, 0.32, 4);
      const matBrizna = new THREE.MeshStandardMaterial({
        color: 0x3f8a4f,
        roughness: 1,
      });

      for (let i = 0; i < 90; i += 1) {
        const angulo = aleatorio() * Math.PI * 2;
        const radio = 3.2 + aleatorio() * 1.3;
        const alto = 0.6 + aleatorio() * 0.8;
        const brizna = new THREE.Mesh(geoBrizna, matBrizna);
        brizna.scale.y = alto;
        brizna.position.set(
          Math.cos(angulo) * radio,
          0.16 * alto,
          Math.sin(angulo) * radio
        );
        brizna.rotation.y = aleatorio() * Math.PI;
        brizna.rotation.z = (aleatorio() - 0.5) * 0.45;
        grupoSuelo.add(brizna);
      }

      // Parches de nieve sobre el césped.
      const matNieveParche = new THREE.MeshStandardMaterial({
        color: 0xeaf4ff,
        roughness: 0.85,
        metalness: 0.02,
      });

      for (let i = 0; i < 18; i += 1) {
        const angulo = aleatorio() * Math.PI * 2;
        const radio = 1.2 + aleatorio() * 3.1;
        const tamano = 0.25 + aleatorio() * 0.45;
        const parche = new THREE.Mesh(
          new THREE.CylinderGeometry(tamano, tamano * 1.15, 0.05, 16),
          matNieveParche
        );
        parche.position.set(
          Math.cos(angulo) * radio,
          0.015,
          Math.sin(angulo) * radio
        );
        parche.scale.z = 0.6 + aleatorio() * 0.6;
        parche.rotation.y = aleatorio() * Math.PI;
        parche.receiveShadow = true;
        grupoSuelo.add(parche);
      }
    } else {
      const nieve = new THREE.Mesh(
        new THREE.SphereGeometry(4.6, 48, 24),
        new THREE.MeshStandardMaterial({
          color: 0xdfeae2,
          roughness: 1,
          metalness: 0,
        })
      );
      nieve.scale.y = 0.07;
      nieve.position.y = -0.18;
      nieve.receiveShadow = true;
      grupoSuelo.add(nieve);

      // Grumos para que la nieve no parezca una superficie lisa.
      const aleatorioNieve = generadorAleatorio(1225);
      const geoGrumo = new THREE.SphereGeometry(1, 12, 8);
      const materialesGrumo = [
        new THREE.MeshStandardMaterial({ color: 0xe8f2ec, roughness: 0.95 }),
        new THREE.MeshStandardMaterial({ color: 0xf4faf6, roughness: 0.9 }),
      ];

      for (let i = 0; i < 28; i += 1) {
        const angulo = aleatorioNieve() * Math.PI * 2;
        const distancia = 0.6 + aleatorioNieve() * 3.8;
        const radio = 0.18 + aleatorioNieve() * 0.45;
        const superficie =
          -0.18 +
          0.07 * Math.sqrt(Math.max(0, 4.6 * 4.6 - distancia * distancia));

        const grumo = new THREE.Mesh(
          geoGrumo,
          materialesGrumo[i % materialesGrumo.length]
        );
        grumo.position.set(
          Math.cos(angulo) * distancia,
          superficie,
          Math.sin(angulo) * distancia
        );
        grumo.scale.set(
          radio,
          radio * (0.35 + aleatorioNieve() * 0.25),
          radio * (0.7 + aleatorioNieve() * 0.5)
        );
        grumo.rotation.y = aleatorioNieve() * Math.PI;
        grumo.receiveShadow = true;
        grupoSuelo.add(grumo);
      }
    }

    escena.add(grupoSuelo);
  }

  function aplicarLook(nuevo = {}) {
    ['color', 'remate', 'luces', 'adornos', 'suelo'].forEach((campo) => {
      if (nuevo[campo]) look[campo] = nuevo[campo];
    });

    crearFollaje();
    crearRemate();
    crearAdornos();
    crearLuces();
    crearSuelo();
  }

  aplicarLook();

  // Vista previa en tiempo real al cambiar las opciones.
  const formularioLook = document.querySelector('.formulario-look');
  if (formularioLook) {
    formularioLook.addEventListener('change', () => {
      const datos = new FormData(formularioLook);
      aplicarLook(Object.fromEntries(datos.entries()));
    });
  }

  // Regalos bajo el árbol --------------------------------------
  const regalos = leerRegalos();
  const abierto = raiz.dataset.abierto === 'true';
  const dueno = raiz.dataset.dueno === 'true';
  const slug = raiz.dataset.slug || '';
  const fechaApertura = raiz.dataset.fecha || 'el día de Navidad';
  const gruposRegalo = [];
  const coloresRegalo = [0xc85151, 0xe9c46a, 0x2f7d5b, 0x4f6d9e, 0xf6efe1, 0xa85f3f];
  const coloresLazo = [0xf6efe1, 0xc85151, 0xe9c46a, 0x1c1508, 0xc85151, 0xe9c46a];

  function crearMoño(tamano, material, altura) {
    const moño = new THREE.Group();
    const nudo = new THREE.Mesh(
      new THREE.SphereGeometry(tamano * 0.1, 10, 8),
      material
    );
    moño.add(nudo);

    [-1, 1].forEach((lado) => {
      const ala = new THREE.Mesh(
        new THREE.TorusGeometry(tamano * 0.12, tamano * 0.035, 8, 14),
        material
      );
      ala.rotation.x = Math.PI / 2;
      ala.rotation.z = lado * 0.55;
      ala.position.x = lado * tamano * 0.14;
      moño.add(ala);
    });

    moño.position.y = altura;
    return moño;
  }

  // Cuatro estilos de caja distintos, elegidos al azar para cada regalo.
  function crearRegalo(tipo, tamano, materialCaja, materialLazo) {
    const grupo = new THREE.Group();

    if (tipo === 0) {
      // Caja clásica con lazo en cruz.
      const alto = tamano * 0.8;
      const caja = new THREE.Mesh(
        new THREE.BoxGeometry(tamano, alto, tamano),
        materialCaja
      );
      caja.position.y = alto / 2;
      caja.castShadow = true;
      caja.receiveShadow = true;
      grupo.add(caja);

      const tapa = new THREE.Mesh(
        new THREE.BoxGeometry(tamano * 1.07, alto * 0.16, tamano * 1.07),
        materialLazo
      );
      tapa.position.y = alto - alto * 0.08;
      tapa.castShadow = true;
      grupo.add(tapa);

      const lazoA = new THREE.Mesh(
        new THREE.BoxGeometry(tamano * 0.15, alto * 1.02, tamano * 1.02),
        materialLazo
      );
      lazoA.position.y = alto / 2;
      grupo.add(lazoA);

      const lazoB = new THREE.Mesh(
        new THREE.BoxGeometry(tamano * 1.02, alto * 1.02, tamano * 0.15),
        materialLazo
      );
      lazoB.position.y = alto / 2;
      grupo.add(lazoB);

      grupo.add(crearMoño(tamano, materialLazo, alto + tamano * 0.05));
    } else if (tipo === 1) {
      // Caja alta con tapa y cinta.
      const ancho = tamano * 0.78;
      const alto = tamano * 1.35;
      const caja = new THREE.Mesh(
        new THREE.BoxGeometry(ancho, alto, ancho),
        materialCaja
      );
      caja.position.y = alto / 2;
      caja.castShadow = true;
      caja.receiveShadow = true;
      grupo.add(caja);

      const tapa = new THREE.Mesh(
        new THREE.BoxGeometry(ancho * 1.1, alto * 0.1, ancho * 1.1),
        materialLazo
      );
      tapa.position.y = alto - alto * 0.04;
      tapa.castShadow = true;
      grupo.add(tapa);

      const lazo = new THREE.Mesh(
        new THREE.BoxGeometry(ancho * 0.16, alto * 0.98, ancho * 1.04),
        materialLazo
      );
      lazo.position.y = alto / 2;
      grupo.add(lazo);

      const cinta = new THREE.Mesh(
        new THREE.BoxGeometry(ancho * 1.04, alto * 0.1, ancho * 1.04),
        materialLazo
      );
      cinta.position.y = alto * 0.62;
      grupo.add(cinta);

      grupo.add(crearMoño(tamano * 0.9, materialLazo, alto + tamano * 0.04));
    } else if (tipo === 2) {
      // Caja cilíndrica tipo lata.
      const radio = tamano * 0.48;
      const alto = tamano * 0.85;
      const cuerpo = new THREE.Mesh(
        new THREE.CylinderGeometry(radio, radio, alto, 28),
        materialCaja
      );
      cuerpo.position.y = alto / 2;
      cuerpo.castShadow = true;
      cuerpo.receiveShadow = true;
      grupo.add(cuerpo);

      const tapa = new THREE.Mesh(
        new THREE.CylinderGeometry(radio * 1.07, radio * 1.07, alto * 0.12, 28),
        materialLazo
      );
      tapa.position.y = alto;
      tapa.castShadow = true;
      grupo.add(tapa);

      const banda = new THREE.Mesh(
        new THREE.CylinderGeometry(radio * 1.02, radio * 1.02, alto * 0.16, 28),
        materialLazo
      );
      banda.position.y = alto * 0.52;
      grupo.add(banda);

      grupo.add(crearMoño(tamano * 0.85, materialLazo, alto + tamano * 0.07));
    } else {
      // Caja ancha y achatada con lazo diagonal y etiqueta.
      const ancho = tamano * 1.25;
      const fondo = tamano * 0.9;
      const alto = tamano * 0.5;
      const caja = new THREE.Mesh(
        new THREE.BoxGeometry(ancho, alto, fondo),
        materialCaja
      );
      caja.position.y = alto / 2;
      caja.castShadow = true;
      caja.receiveShadow = true;
      grupo.add(caja);

      const tapa = new THREE.Mesh(
        new THREE.BoxGeometry(ancho * 1.05, alto * 0.18, fondo * 1.05),
        materialLazo
      );
      tapa.position.y = alto - alto * 0.08;
      tapa.castShadow = true;
      grupo.add(tapa);

      const lazo = new THREE.Mesh(
        new THREE.BoxGeometry(ancho * 1.05, alto * 1.04, fondo * 0.16),
        materialLazo
      );
      lazo.position.y = alto / 2;
      lazo.rotation.y = 0.55;
      grupo.add(lazo);

      const etiqueta = new THREE.Mesh(
        new THREE.BoxGeometry(tamano * 0.24, tamano * 0.16, 0.02),
        new THREE.MeshStandardMaterial({ color: 0xf6efe1, roughness: 0.6 })
      );
      etiqueta.position.set(tamano * 0.25, alto * 0.55, fondo / 2 + 0.012);
      grupo.add(etiqueta);

      grupo.add(crearMoño(tamano * 0.8, materialLazo, alto + tamano * 0.03));
    }

    return grupo;
  }

  regalos.forEach((regalo, indice) => {
    const rnd = generadorAleatorio(1000 + indice * 7919);
    const tipo = Math.floor(rnd() * 4);
    const tamano = 0.46 + rnd() * 0.26;
    const color = coloresRegalo[Math.floor(rnd() * coloresRegalo.length)];
    const colorLazo = coloresLazo[Math.floor(rnd() * coloresLazo.length)];

    const materialCaja = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.45,
      metalness: 0.08,
    });
    const materialLazo = new THREE.MeshStandardMaterial({
      color: colorLazo,
      roughness: 0.35,
      metalness: 0.25,
    });

    const grupo = crearRegalo(tipo, tamano, materialCaja, materialLazo);
    const angulo = indice * 2.39996 + 0.7;
    const radio = 1.75 + ((indice * 0.37) % 1) * 1.55;
    grupo.position.set(
      Math.cos(angulo) * radio,
      0.02,
      Math.sin(angulo) * radio
    );
    grupo.rotation.y = angulo + rnd() * 0.8;

    grupo.userData.indice = indice;
    grupo.userData.de = regalo.de || null;
    gruposRegalo.push(grupo);
    arbol.add(grupo);
  });

  // Iluminar la caja del regalo que ya envió este navegador.
  let regaloPropio = null;

  function iluminarRegalo(grupo) {
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.022, 10, 48),
      new THREE.MeshBasicMaterial({
        color: 0xf5d996,
        transparent: true,
        opacity: 0.8,
      })
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.04;
    grupo.add(halo);
    grupo.userData.halo = halo;

    grupo.traverse((hijo) => {
      if (hijo.isMesh && hijo.material && hijo.material.emissive) {
        hijo.material.emissive.setHex(0xe9c46a);
        hijo.material.emissiveIntensity = 0.5;
      }
    });
  }

  function marcarRegaloPropio() {
    if (regaloPropio || !window.ArbolAlmacen || !slug) return;
    const registro = window.ArbolAlmacen.leerRegalo(slug);
    if (
      registro &&
      Number.isInteger(registro.indice) &&
      gruposRegalo[registro.indice]
    ) {
      regaloPropio = gruposRegalo[registro.indice];
      iluminarRegalo(regaloPropio);
    }
  }

  if (window.ArbolAlmacen && slug) {
    marcarRegaloPropio();
    window.addEventListener('load', marcarRegaloPropio, { once: true });
  }

  // Nieve cayendo ----------------------------------------------
  const cantidadCopos = 240;
  const posiciones = new Float32Array(cantidadCopos * 3);
  const velocidades = new Float32Array(cantidadCopos);
  const rndNieve = generadorAleatorio(26);
  for (let i = 0; i < cantidadCopos; i += 1) {
    posiciones[i * 3] = (rndNieve() - 0.5) * 20;
    posiciones[i * 3 + 1] = rndNieve() * 13;
    posiciones[i * 3 + 2] = (rndNieve() - 0.5) * 15;
    velocidades[i] = 0.25 + rndNieve() * 0.55;
  }
  const geometriaNieve = new THREE.BufferGeometry();
  geometriaNieve.setAttribute(
    'position',
    new THREE.BufferAttribute(posiciones, 3)
  );
  const nieve = new THREE.Points(
    geometriaNieve,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.05,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  escena.add(nieve);

  // Interacción -------------------------------------------------
  const raycaster = new THREE.Raycaster();
  const puntero = new THREE.Vector2();
  const inicioPuntero = { x: 0, y: 0 };
  let temporizadorAviso;

  function mostrarAviso(regalo) {
    let aviso = raiz.querySelector('.aviso-3d');
    if (!aviso) {
      aviso = document.createElement('div');
      aviso.className = 'aviso-3d';
      aviso.setAttribute('role', 'status');
      raiz.appendChild(aviso);
    }

    if (abierto) {
      aviso.textContent = `🎁 Regalo de ${regalo.userData.de} · su mensaje te espera abajo`;
    } else if (dueno) {
      aviso.textContent = `🎁 Regalo de ${regalo.userData.de} · se abrirá el ${fechaApertura}`;
    } else {
      aviso.textContent =
        '🎁 Regalo misterioso · entra con la clave para saber de quién es';
    }

    aviso.classList.add('visible');
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => aviso.classList.remove('visible'), 3400);
  }

  renderer.domElement.addEventListener('pointerdown', (evento) => {
    inicioPuntero.x = evento.clientX;
    inicioPuntero.y = evento.clientY;
  });

  renderer.domElement.addEventListener('pointerup', (evento) => {
    if (esDemo) return;

    const movimiento = Math.hypot(
      evento.clientX - inicioPuntero.x,
      evento.clientY - inicioPuntero.y
    );
    if (movimiento > 6) return;

    const rect = renderer.domElement.getBoundingClientRect();
    puntero.x = ((evento.clientX - rect.left) / rect.width) * 2 - 1;
    puntero.y = -((evento.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(puntero, camara);
    const impactos = raycaster.intersectObjects(gruposRegalo, true);
    if (!impactos.length) return;

    let objeto = impactos[0].object;
    while (objeto && objeto.userData.indice === undefined) {
      objeto = objeto.parent;
    }
    if (!objeto) return;

    mostrarAviso(objeto);

    if (abierto) {
      const tarjeta = document.getElementById(
        `regalo-${objeto.userData.indice}`
      );
      if (tarjeta) {
        const modal = tarjeta.closest('dialog');
        if (modal && !modal.open) {
          if (typeof modal.showModal === 'function') modal.showModal();
          else modal.setAttribute('open', '');
        }
        requestAnimationFrame(() => {
          tarjeta.scrollIntoView({ behavior: 'smooth', block: 'center' });
          tarjeta.classList.add('destacado');
          setTimeout(() => tarjeta.classList.remove('destacado'), 1700);
        });
      }
    }
  });

  // Tamaño ------------------------------------------------------
  const observador = new ResizeObserver(() => {
    const ancho = raiz.clientWidth;
    const alto = raiz.clientHeight;
    if (!ancho || !alto) return;
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
    renderer.setSize(ancho, alto);
  });
  observador.observe(raiz);

  // Bucle -------------------------------------------------------
  const reloj = new THREE.Clock();
  const posicionesNieve = geometriaNieve.attributes.position;

  function animar() {
    requestAnimationFrame(animar);

    const delta = Math.min(reloj.getDelta(), 0.05);
    const tiempo = reloj.elapsedTime;

    controles.update();

    for (let i = 0; i < cantidadCopos; i += 1) {
      let y = posicionesNieve.getY(i) - velocidades[i] * delta;
      if (y < 0) y = 13;
      posicionesNieve.setY(i, y);
    }
    posicionesNieve.needsUpdate = true;

    remate.scale.setScalar(1 + Math.sin(tiempo * 2) * 0.035);
    remate.rotation.y = Math.sin(tiempo * 0.6) * 0.25;
    if (luzEstrella) {
      luzEstrella.intensity = 22 + Math.sin(tiempo * 2) * 5;
    }
    lucesExtra.forEach((luz, indice) => {
      luz.intensity = 5 + Math.sin(tiempo * 2 + indice * 1.7) * 2;
    });

    bombillas.forEach((bombilla) => {
      const onda = Math.sin(tiempo * bombilla.velocidad + bombilla.fase);
      if (look.luces === 'colores') {
        const encendida = onda > -0.15;
        bombilla.material.emissiveIntensity = encendida ? 1.8 : 0.04;
        const color =
          COLORES_BULBO[
            Math.floor(
              (tiempo * 0.9 + bombilla.desfase) % COLORES_BULBO.length
            )
          ];
        bombilla.material.color.setHex(color);
        bombilla.material.emissive.setHex(color);
      } else {
        bombilla.material.emissiveIntensity = 1.0 + onda * 0.35;
      }
    });

    if (look.luces === 'colores') {
      lucesExtra.forEach((luz, indice) => {
        const color =
          COLORES_BULBO[
            Math.floor((tiempo * 0.9 + indice * 1.1) % COLORES_BULBO.length)
          ];
        luz.color.setHex(color);
      });
    }

    if (regaloPropio && regaloPropio.userData.halo) {
      const halo = regaloPropio.userData.halo;
      halo.scale.setScalar(1 + Math.sin(tiempo * 3) * 0.1);
      halo.material.opacity = 0.55 + Math.sin(tiempo * 3) * 0.25;
    }

    renderer.render(escena, camara);
  }

  animar();
}
