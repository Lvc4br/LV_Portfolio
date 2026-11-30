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

  validation {
    condition     = startswith(trimspace(var.ssh_public_key), "ssh-")
    error_message = "ssh_public_key must contain an OpenSSH public key, never a private key."
  }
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

  validation {
    condition     = endswith(var.instance_shape, ".Flex")
    error_message = "This configuration currently supports OCI Flex shapes only because shape_config is required."
  }
}

variable "instance_ocpus" {
  type    = number
  default = 1

  validation {
    condition     = var.instance_ocpus >= 1
    error_message = "instance_ocpus must be at least 1."
  }
}

variable "instance_memory_gbs" {
  type    = number
  default = 6

  validation {
    condition     = var.instance_memory_gbs >= 1
    error_message = "instance_memory_gbs must be at least 1 GB."
  }
}

variable "boot_volume_size_gbs" {
  type    = number
  default = 50

  validation {
    condition     = var.boot_volume_size_gbs >= 50
    error_message = "boot_volume_size_gbs must be at least 50 GB."
  }
}
