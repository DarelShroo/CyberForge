# Versiones fijadas y huellas SHA-256 de lo que se instala. Se carga con «source».
# Cambiarlas exige repetir las pruebas: docs/operations/KATA_OPERATIONS.md.
KATA_VERSION=4.4.0
KATA_SHA256=ccbc0cbc591089d0c57012b78da64b23ef43e0bac0f869dc7bfebe8588c33986
CONTAINERD_VERSION=2.3.8
CONTAINERD_SHA256=d48f59cc73527a4f3f212e24004ff31e6819515ee0e96f289a3fbd7201c4fda6
CNI_VERSION=1.10.0
CNI_SHA256=ce8603d6a1bd448efba5bd6dc44f38dce349f821aa57e1bb354b52628ebf1853
KATA_QEMU=/opt/kata/bin/qemu-system-x86_64-no-shared-fs
KATA_SHIM=/opt/kata/runtime-rs/bin/containerd-shim-kata-v2
CTR=(/opt/cyberforge/containerd/ctr -a /run/cyberforge/containerd/containerd.sock -n cyberforge)
