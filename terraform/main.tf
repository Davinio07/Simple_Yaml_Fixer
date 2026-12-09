resource "kubernetes_deployment_v1" "app" {
  metadata {
    name      = var.app-name
    namespace = var.namespace-name
    labels = {
      app         = var.app-name
      environment = var.environment
    }
  }

  spec {
    replicas = 2

    selector {
      match_labels = {
        app = var.app-name
      }
    }

    template {
      metadata {
        labels = {
          app = var.app-name
        }
      }

      spec {
        container {
          name  = var.app-name
          image = var.image
          resources {
            requests = {
              memory = var.req-mem
              cpu    = var.req-cpu
            }
            limits = {
              memory = var.lim-mem
              cpu    = var.lim-cpu
            }
          }
          port {
            container_port = var.container-port
          }
          security_context {
            run_as_non_root            = true
            allow_privilege_escalation = false
            capabilities {
              drop = ["ALL"]
            }
          }
        }
      }
    }
  }
}


resource "kubernetes_service_v1" "app" {
  metadata {
    name      = var.app-name
    namespace = var.namespace-name
    labels = {
      app         = var.app-name
      environment = var.environment
    }
  }
  spec {
    selector = {
      app = var.app-name
    }
    port {
      name        = var.port-name
      protocol    = var.protocol
      port        = var.container-port
      target_port = var.target-port
    }
  }
}

resource "kubernetes_ingress_v1" "app" {
  metadata {
    name      = var.app-name
    namespace = var.namespace-name
    labels = {
      app         = var.app-name
      environment = var.environment
    }
  }

  spec {
    # Use OpenShift's default HTTPS certificate
    tls {}

    rule {
      host = "${var.app-name}-${var.namespace-name}.apps.rm2.thpm.p1.openshiftapps.com"

      http {
        path {
          path      = "/"
          path_type = "Prefix"

          backend {
            service {
              name = kubernetes_service_v1.app.metadata[0].name
              port {
                number = var.container-port
              }
            }
          }
        }
      }
    }
  }
}