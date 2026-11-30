# OCI Terraform Foundation

Review-first Terraform foundation for the LV Portfolio OCI deployment. The configuration provisions a VCN, internet gateway, route table, public subnet, security list, and configurable Ubuntu compute instance.

The configuration has passed the repository's automated Terraform formatting, initialization, and validation workflow. This does **not** mean resources have been provisioned or that a tenancy-specific plan has been reviewed.

## Prerequisites

- Terraform >= 1.5
- OCI tenancy and API-key profile configured locally
- SSH key pair (only the public key belongs in Terraform variables)
- A compatible Ubuntu image OCID and availability domain from your own tenancy
- A public IPv4 address for SSH ingress, entered as a single `/32`

## Configure

1. Copy `terraform.tfvars.example` to `terraform.tfvars`.
2. Replace every placeholder with values from your OCI tenancy.
3. Confirm the region, compartment, availability domain, image OCID, shape, OCPU, memory, and boot-volume size.
4. Confirm that the selected shape and resources are eligible for Always Free in your tenancy and region. Availability and eligibility are not guaranteed.
5. Keep `terraform.tfvars`, API private keys, SSH private keys, and Terraform state out of Git.

## Validate and plan

Run from this directory:

```sh
terraform init
terraform fmt -check -recursive
terraform validate
terraform plan -out=tfplan
terraform show tfplan
```

Review the full plan and estimated charges in the OCI Console before applying. Do not run `terraform apply` until the account, region, resource sizes, network exposure, and cost implications have been independently checked and explicitly approved.

## Network exposure

- SSH (TCP 22): only the configured IPv4 `/32`
- HTTP (TCP 80): public
- HTTPS (TCP 443): public
- All outbound traffic: allowed

The admin API must remain bound to localhost or a private interface and must not be exposed through these public ingress rules.

## After provisioning

Provisioning is intentionally separate from application deployment. The optional `cloud-init.yaml` is not currently attached to the instance resource. Install and configure Docker/Compose, Nginx, TLS, monitoring, and the backend only after SSH access and host hardening have been verified.

Terraform state and `terraform.tfvars` are excluded from Git. Back up state securely; it can contain sensitive infrastructure metadata.
