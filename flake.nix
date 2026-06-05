{
  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs?ref=nixos-unstable";
  };
  outputs = {
    self,
    nixpkgs,
  }: let
    eachSystem = callback:
      nixpkgs.lib.genAttrs
      nixpkgs.lib.systems.flakeExposed
      (system: callback nixpkgs.legacyPackages.${system});
  in {
    devShells = eachSystem (pkgs: {
      default = pkgs.mkShellNoCC {
        packages = with pkgs; [
          nodejs_23
          pnpm
        ];
      };
    });
  };
}
