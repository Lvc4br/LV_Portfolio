variable "region" {
  type = string
}

variable "tenancy_ocid" {
  type = string
}

variable "user_ocid" {
  type = string
}

variable "fingerprint" {
  type = string
}

variable "private_key_path" {
  type = string
}

variable "compartment_ocid" {
  type = string
}

variable "availability_domain" {
  type = string
}

variable "image_ocid" {
  type = string
}

variable "ssh_public_key" {
  type = string
}

variable "ssh_ingress_cidr" {
  type        = string
  description = "Your public IPv4 address in CIDR form (e.g. 203.0.113.10/32); never use 0.0.0.0/0 for SSH."

  validation {
    condition     = can(cidrnetmask(var.ssh_ingress_cidr)) && endswith(var.ssh_ingress_cidr, "/32")
    error_message = "ssh_ingress_cidr must be a valid IPv4 /32 address."
  }
}

variable "instance_name" {
  type    = string
  default = "luca-portfolio-host"
}

variable "instance_shape" {
  type    = string
  default = "VM.Standard.A1.Flex"
}

variable "instance_ocpus" {
  type    = number
  default = 1
}

variable "instance_memory_gbs" {
  type    = number
  default = 6
}

variable "boot_volume_size_gbs" {
  type    = number
  default = 50
}
