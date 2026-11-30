# OCI Terraform Foundation

Review-first Terraform foundation for the LV Portfolio OCI deployment. The configuration provisions a VCN, internet gateway, route table, public subnet, security list, and configurable Ubuntu Flex compute instance.

The repository workflow validates formatting, provider initialization, and Terraform configuration. A passing CI run does **not** prove that the selected image, shape, capacity, Always Free eligibility, tenancy quotas, or actual cost are valid for your OCI account.

## Prerequisites

- Terraform >= 1.5
- OCI tenancy and API-key profile configured locally
- SSH key pair (only the public key belongs in Terraform variables)
- A compatible Ubuntu image OCID and availability domain from your own tenancy
- A public IPv4 address for SSH ingress, entered as a single `/32`

## Configure

1. Copy `terraform.tfvars.example` to `terraform.tfvars`.
2. Replace every placeholder with values from your OCI tenancy.
3. Confirm the region, compartment, availability domain, image OCID, Flex shape, OCPU, memory, and boot-volume size.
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

The committed `.terraform.lock.hcl` pins the OCI provider version and verified checksums for Linux AMD64, macOS ARM64, and Windows AMD64. CI initializes with `-lockfile=readonly`, so provider changes require an intentional lockfile update. Never commit `.terraform/`, `terraform.tfvars`, `tfplan`, or state files.

Review the full plan and estimated charges in the OCI Console before applying. Do not run `terraform apply` until the account, region, resource sizes, network exposure, and cost implications have been independently checked and explicitly approved.

## Host bootstrap and network exposure

The instance receives `cloud-init.yaml` as user data. On first boot it updates packages, installs Ubuntu's Docker Engine and Compose v2 packages, enables Docker, and adds the default `ubuntu` user to the docker group. Reconnect after first boot for the new group membership to take effect. Confirm package availability for the chosen Ubuntu image before applying.

- SSH (TCP 22): only the configured IPv4 `/32`
- HTTP (TCP 80): public
- HTTPS (TCP 443): public
- All outbound traffic: allowed

The admin API must remain bound to localhost and must never be exposed through public ingress rules. Docker group membership grants root-equivalent privileges; use a dedicated deployment user and hardening policy before production use.

## After provisioning

Cloud-init only bootstraps Docker. It does not configure Nginx, DNS, TLS certificates, monitoring, OCI Object Storage, IAM policies, or the backend's production environment. Configure and verify those separately before running the backend deployment workflow. The workflow expects Docker Compose, `/opt/luca-portfolio-backend/.env`, writable deployment directory, and GitHub environment secrets for pinned SSH host verification.

Terraform state and `terraform.tfvars` are excluded from Git. Back up state securely; it can contain sensitive infrastructure metadata.
