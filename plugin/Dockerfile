FROM devkitpro/devkitppc:latest

# Install wut/wups/wums packages and common deps (best-effort; matches typical Aroma plugin builds)
RUN dkp-pacman -Syu --noconfirm && \
    dkp-pacman -S --noconfirm --needed \
      wut wut-tools wups wums \
      wiiu-libkernel wiiu-libmocha wiiu-libfunctionpatcher wiiu-libnotifications \
      ppc-pkg-config || true

WORKDIR /project
CMD ["bash", "-lc", "make clean && make -j$(nproc)"]
