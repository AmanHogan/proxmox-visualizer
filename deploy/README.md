# Deploying to k3s

These manifests mirror how `commitments` is deployed (see `k3s-data-platform` repo). They
are kept here for reference — copy them into the infra repo before applying:

```
cp deploy/deployment.yaml  ~/dev/k3s-data-platform/manifests/proxmox-visualizer/deployment.yaml
cp deploy/service.yaml     ~/dev/k3s-data-platform/manifests/proxmox-visualizer/service.yaml
cp deploy/argocd-app.yaml  ~/dev/k3s-data-platform/argocd-apps/proxmox-visualizer.yaml
```

Then create the `proxmox-visualizer-secrets` Secret in the `proxmox-visualizer` namespace. The 3
Proxmox nodes are independent installs, not a cluster, so each has its own token secret even
though they share `PROXMOX_TOKEN_ID`:

```
kubectl create secret generic proxmox-visualizer-secrets -n proxmox-visualizer \
  --from-literal=PROXMOX_TOKEN_ID="root@pam!dashboard" \
  --from-literal=PROXMOX_TOKEN_SECRET_PVE1="<pve1 secret>" \
  --from-literal=PROXMOX_TOKEN_SECRET_PVE2="<pve2 secret>" \
  --from-literal=PROXMOX_TOKEN_SECRET_PVE3="<pve3 secret>"
```

(add `K3S_API_URL`/`K3S_API_TOKEN` literals too if using the optional k3s section). Then commit
the copied manifests, push, and apply `argocd-app.yaml` once:

```
kubectl apply -f ~/dev/k3s-data-platform/argocd-apps/proxmox-visualizer.yaml
```
