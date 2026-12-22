import type { HttpOperationNode, Macro } from "@kubb/ast";
import type {
	PluginOptions,
	PluginType,
	ResolvedPluginOptions,
	Resolver,
	ResolverInput,
} from "@kubb/kit";

export type ClientSelector = "fetch" | "axios" | "ky" | "client";
export type Variant = "query" | "infiniteQuery" | "mutation";
export type KeyTransformer = (props: {
	node: HttpOperationNode;
	variant: Variant;
}) => readonly unknown[];
type Naming = {
	name(node: HttpOperationNode): string;
	optionsName(node: HttpOperationNode): string;
	keyName(node: HttpOperationNode): string;
	keyTypeName(node: HttpOperationNode): string;
};
export type ResolverSolidQuery = Resolver & Record<Variant, Naming>;
type Config = { methods: string[]; importPath: string };
interface Settings {
	hooks: boolean;
	scope: string;
	cache: boolean;
	infinite: false | { queryParam: string };
	returnType: "data" | "full";
	queryKey: KeyTransformer;
	mutationKey: KeyTransformer;
}
export type PluginSolidQueryOptions =
	PluginOptions<PluginSolidQueryResolvedOptions> &
		Partial<Settings> & {
			client?: ClientSelector;
			query?: Partial<Config> | false;
			mutation?: Partial<Config> | false;
			resolver?: ResolverInput<ResolverSolidQuery>;
			macros?: Macro[];
		};
export type SolidQueryOptions = PluginSolidQueryOptions;
export interface PluginSolidQueryResolvedOptions
	extends ResolvedPluginOptions<PluginSolidQueryResolvedOptions>,
		Settings {
	client: { pluginName: string };
	query: Config | false;
	mutation: Config | false;
	resolver: ResolverSolidQuery;
}
export type PluginSolidQuery = PluginType<
	"plugin-solid-query",
	PluginSolidQueryOptions,
	PluginSolidQueryResolvedOptions,
	ResolverSolidQuery
>;
declare global {
	namespace Kubb {
		interface PluginRegistry {
			"plugin-solid-query": PluginSolidQuery;
		}
	}
}
