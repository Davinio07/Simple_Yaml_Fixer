const SIZES = {
      small:  { replicas: 1, cpuReq: "100m", memReq: "128Mi", cpuLim: "250m",  memLim: "256Mi" },
      medium: { replicas: 2, cpuReq: "250m", memReq: "256Mi", cpuLim: "500m",  memLim: "512Mi" },
      large:  { replicas: 3, cpuReq: "500m", memReq: "512Mi", cpuLim: "1000m", memLim: "1Gi" }
    };

    const inputs = ["appName", "image", "port", "env", "size", "exposeRoute"];

    function generateYAML() {
      const rawName = document.getElementById("appName").value.trim().toLowerCase();
      const appName = rawName.replace(/[^a-z0-9-]/g, "-") || "my-app";
      const image = document.getElementById("image").value.trim() || "nginx:latest";
      const port = document.getElementById("port").value || 8080;
      const env = document.getElementById("env").value;
      const size = SIZES[document.getElementById("size").value];
      const exposeRoute = document.getElementById("exposeRoute").checked;

      let yaml = `# Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${appName}
  labels:
    app: ${appName}
    environment: ${env}
spec:
  replicas: ${size.replicas}
  selector:
    matchLabels:
      app: ${appName}
  template:
    metadata:
      labels:
        app: ${appName}
    spec:
      containers:
        - name: ${appName}
          image: ${image}
          resources:
            requests:
              memory: "${size.memReq}"
              cpu: "${size.cpuReq}"
            limits:
              memory: "${size.memLim}"
              cpu: "${size.cpuLim}"
          ports:
            - containerPort: ${port}
          securityContext:
            runAsNonRoot: true
            allowPrivilegeEscalation: false
            capabilities:
              drop:
                - ALL
---
# Service
apiVersion: v1
kind: Service
metadata:
  name: ${appName}
  labels:
    app: ${appName}
    environment: ${env}
spec:
  selector:
    app: ${appName}
  ports:
    - name: http
      protocol: TCP
      port: 8080
      targetPort: ${port}`;

      if (exposeRoute) {
        yaml += `
---
# Route (OpenShift-native HTTPS)
apiVersion: route.openshift.io/v1
kind: Route
metadata:
  name: ${appName}
  labels:
    app: ${appName}
    environment: ${env}
spec:
  to:
    kind: Service
    name: ${appName}
  port:
    targetPort: http
  tls:
    termination: edge
    insecureEdgeTerminationPolicy: Redirect`;
      }

      document.getElementById("yamlOutput").textContent = yaml;
      document.getElementById("ocCommand").textContent = `oc apply -f ${appName}.yaml`;
      return { yaml, appName };
    }

    inputs.forEach(id => {
      document.getElementById(id).addEventListener("input", generateYAML);
      document.getElementById(id).addEventListener("change", generateYAML);
    });

    document.getElementById("copyBtn").addEventListener("click", () => {
      const { yaml } = generateYAML();
      navigator.clipboard.writeText(yaml);
      const btn = document.getElementById("copyBtn");
      btn.textContent = "Copied!";
      setTimeout(() => (btn.textContent = "Copy"), 1500);
    });

    document.getElementById("downloadBtn").addEventListener("click", () => {
      const { yaml, appName } = generateYAML();
      const blob = new Blob([yaml], { type: "text/yaml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${appName}.yaml`;
      a.click();
      URL.revokeObjectURL(url);
    });

    generateYAML();