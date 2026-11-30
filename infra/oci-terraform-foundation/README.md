# OCI Terraform Foundation

Safe, review-first OCI foundation for LV Portfolio. This scaffold creates a VCN and a configurable Ubuntu ARM compute instance, using security rules that restrict SSH to a supplied CIDR. Review `terraform plan` before applying.

## Prerequisites
- Terraform >= 1.5
- OCI CLI configured locally (`oci session authenticate` or API-key profile)
- SSH public key
- Image and availability-domain OCIDs selected in your tenancy

## Steps
1. Copy `terraform.tfvars.example` to `terraform.tfvars` and fill in tenancy/user/fingerprint/key, region, compartment, AD, image OCID and your public IPv4 CIDR.
2. Set the instance shape and shape config within Always Free eligibility and capacity.
3. `terraform init`, `terraform fmt -check`, `terraform validate`, `terraform plan`.
4. Review all resource changes and cost implications before `terraform apply`.
5. After provisioning, use SSH and install Docker/Compose; do not put secrets in this repository.

Terraform state and terraform.tfvars are excluded from Git.
