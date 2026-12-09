variable "app-name" {
  type    = string
  default = "uwv"
}

variable "environment" {
  type    = string
  default = "dev"
}

variable "image" {
  type    = string
  default = "image-registry.openshift-image-registry.svc:5000/cruzdavinio-dev/uwv-generator:latest"
}

variable "req-mem" {
  type    = string
  default = "256Mi"
}

variable "req-cpu" {
  type    = string
  default = "250m"
}

variable "lim-mem" {
  type    = string
  default = "512Mi"
}

variable "lim-cpu" {
  type    = string
  default = "500m"
}

variable "container-port" {
  type    = number
  default = 8080
}

variable "port-name" {
  type    = string
  default = "http"
}

variable "protocol" {
  type    = string
  default = "TCP"
}

variable "target-port" {
  type    = string
  default = "8080"
}

variable "namespace-name" {
  type    = string
  default = "cruzdavinio-dev"
}

variable "port-type" {
  type    = string
  default = "NodePort"
}

variable "secret-name" {
  type    = string
  default = "tls-secret"
}