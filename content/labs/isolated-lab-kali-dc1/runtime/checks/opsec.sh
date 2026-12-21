#!/usr/bin/env bash
# Revisión de los cinco controles con las evidencias de VirtualBox y del anfitrión.
source "$(dirname "$0")/_lib.sh"
F=/root/lab/opsec.txt
[[ -s $F ]] || fail "No encuentro $F. Escribe 1=si|no ... 5=si|no, una línea por control."
declare -A esp=([1]=no [2]=no [3]=si [4]=no [5]=si)
declare -A pista=(
  [1]="Control 1: mira todos los nicN de DC-1, no solo el primero."
  [2]="Control 2: revisa anfitrion.txt."
  [3]="Control 3: compara la Promisc Policy de cada adaptador de Kali y de DC-1."
  [4]="Control 4: mira clipboard y draganddrop de DC-1."
  [5]="Control 5: busca Base_Red_Aislada en las dos máquinas."
)
for n in 1 2 3 4 5; do
  v=$(valor "$F" "$n" | sed 's/í/i/')
  [[ $v == si || $v == no ]] || fail "Falta el control $n o su valor no es si/no."
  [[ $v == "${esp[$n]}" ]] || fail "El control $n no es correcto. ${pista[$n]}"
done
pass "Correcto: fallan tres controles. DC-1 tiene un segundo adaptador en PUENTE (la diana está en la red física), el anfitrión reenvía IPv4 y DC-1 permite arrastrar y soltar. No enciendas la diana hasta corregirlos y toma de nuevo Base_Red_Aislada."
