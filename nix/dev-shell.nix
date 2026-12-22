{
  perSystem = {pkgs, ...}: {
    devShells.default = pkgs.mkShell {
      packages = [pkgs.bun pkgs.nodejs_24];
    };
  };
}
