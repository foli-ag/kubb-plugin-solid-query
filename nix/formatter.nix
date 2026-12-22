{inputs, ...}: {
  imports = [inputs.treefmt-nix.flakeModule];
  perSystem = {
    treefmt.projectRootFile = "flake.nix";
    treefmt.programs.alejandra.enable = true;
  };
}
