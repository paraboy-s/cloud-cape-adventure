function buildGull(parent, api) {
  // One indexed mesh, including the two flexible wings.
  const xyz = [], rgb = [], triangles = [], wings = [];
  const tau = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const white = new THREE.Color(0xfffcf3), pearl = new THREE.Color(0xf0f6fb);
  const blue = new THREE.Color(0xadc3d7), dark = new THREE.Color(0x253852);
  const golden = new THREE.Color(0xffb328), coral = new THREE.Color(0xf77929);
  const shade = new THREE.Color();
  function vertex(x, y, z, color) {
    xyz.push(x, y, z);
    rgb.push(color.r, color.g, color.b);
  }
  function joinRing(start, n, reverse) {
    for (let k = 0; k < n; k++) {
      const a = start + k, b = start + (k + 1) % n;
      if (reverse) triangles.push(a, a+n, b, b, a+n, b+n);
      else triangles.push(a, b, a+n, b, b+n, a+n);
    }
  }
  // The rows run from tail to beak. The last coordinate fans out tail feathers.
  function loft(rows, n = 12, x = 0) {
    rows.forEach(([z, y, w, h, col, fan = 0], i) => {
      const first = xyz.length / 3;
      for (let k = 0; k < n; k++) {
        const a = k * tau / n;
        vertex(x + w*cos(a), y + h*sin(a), z + fan*cos(a)**2, col);
      }
      if (i) joinRing(first - n, n, false);
    });
  }
  loft([
    [-.204, .013, .058, .0003, pearl, .021], [-.190, .012, .060, .004, pearl, .018],
    [-.105, .007, .033, .010, white], [-.067, .002, .018, .002, white]
  ]);
  loft([
    [-.150, .008, 0, 0, pearl], [-.104, .004, .027, .024, pearl],
    [-.050, .002, .046, .040, pearl], [.020, 0, .056, .049, white],
    [.068, .001, .051, .046, white], [.098, .007, .039, .036, white],
    [.122, .013, 0, 0, white]
  ]);
  function oval(x, y, z, r, color, n) {
    const rings = [];
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI * (i/6 - .5);
      rings.push([z + sin(a)*r, y, cos(a)*r, cos(a)*r, color]);
    }
    loft(rings, n, x);
  }
  oval(0, .018, .110, .044, white, 12);
  for (const side of [-1, 1]) oval(.035*side, .026, .131, .0078, dark, 8);
  loft([
    [.136,.013,.018,.013,golden], [.156,.012,.016,.012,golden],
    [.180,.012,.010,.009,golden], [.193,.008,.005,.007,coral],
    [.199,.002,0,0,coral]
  ], 8);

  // Span, dihedral, leading and trailing edge, thickness, primary pigmentation.
  const plan = [
    [.017, .008, .068, -.084, .014, 0],
    [.077, .028, .074, -.079, .016, 0],
    [.139, .052, .082, -.068, .015, 0],
    [.199, .076, .088, -.054, .013, 0],
    [.235, .083, .086, -.049, .012, 0],
    [.275, .077, .073, -.050, .011, 0],
    [.322, .063, .049, -.058, .010, 0],
    [.355, .049, .029, -.066, .009, .05],
    [.364, .045, .023, -.059, .008, .14],
    [.385, .034, .007, -.078, .008, .90],
    [.391, .031, .003, -.067, .007, 1],
    [.421, .017, -.023, -.087, .006, 1],
    [.426, .014, -.028, -.076, .006, 1],
    [.458, .002, -.060, -.099, .005, 1],
    [.462, .001, -.065, -.091, .004, 1],
    [.486, -.006, -.094, -.109, .003, .85],
    [.499, -.008, -.114, -.115, .0001, .35]
  ];
  const slices = 12;
  for (const side of [-1, 1]) {
    const start = xyz.length / 3;
    wings.push({side, start});
    plan.forEach(([x, y, front, back, h, ink], i) => {
      for (let j = 0; j < slices; j++) {
        const a = j*tau/slices, chord = .5 - .5*cos(a);
        const camber = h*(sin(a)*(1 + .48*cos(a)) + .48*sin(a)**2);
        shade.copy(pearl).lerp(blue, Math.max(0, sin(a))*.84)
          .lerp(white, Math.max(0, chord-.68)*3)
          .lerp(dark, Math.min(1, ink*(.78+.53*chord)));
        vertex(side*x, y + camber, front + (back-front)*chord, shade);
      }
      if (i) joinRing(start + (i-1)*slices, slices, side === 1);
    });
  }
  const geometry = new THREE.BufferGeometry();
  const pos = new THREE.Float32BufferAttribute(xyz, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', pos);
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), .59);
  const normal = geometry.getAttribute('normal').setUsage(THREE.DynamicDrawUsage);
  const rest = normal.array.slice();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshPhongMaterial({
    vertexColors: true, shininess: 8, specular: 0x10151b
  }));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData.dynamic = true;
  parent.add(mesh);

  return (t, phase = 0) => {
    const cycle = t*1.22 + phase, beat = t*13.8 + phase;
    const drive = Math.max(0, Math.min(1, (cos(cycle) - .09)*1.61));
    const flap = drive*drive*(3-2*drive);
    const glide = .046*sin(t*2.1 + phase);
    // Integrate along each wing: the wrist follows the shoulder with a short delay.
    let x = plan[0][0], y = plan[0][1];
    for (let i = 0; i < plan.length; i++) {
      const row = plan[i], prev = plan[Math.max(0, i-1)];
      const span = row[0]*2, wrist = Math.min(1, Math.max(0, (span-.34)*3.5));
      const angle = glide + flap*(.48*sin(beat - span*.38)
        + wrist*(.29*sin(beat - 1.06) + .09));
      const c = cos(angle), s = sin(angle);
      const dx = row[0]-prev[0], dy = row[1]-prev[1];
      x += dx*c - dy*s;
      y += dx*s + dy*c;
      for (const {side, start} of wings) {
        let k = 3*(start+i*slices);
        for (let j = 0; j < slices; j++, k+=3) {
          const height = xyz[k+1]-row[1];
          pos.array[k] = side*(x - s*height);
          pos.array[k+1] = y + c*height;
          normal.array[k] = c*rest[k] - side*s*rest[k+1];
          normal.array[k+1] = side*s*rest[k] + c*rest[k+1];
        }
      }
    }
    pos.needsUpdate = normal.needsUpdate = true;
    mesh.rotation.x = .02*sin(cycle) + .04*flap*cos(beat);
    mesh.position.y = .006*sin(cycle) - .012*flap*sin(beat - .2);
  };
}
