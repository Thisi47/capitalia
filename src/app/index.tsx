import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";

export default function Index() {
  return (
    <View className="flex-1 justify-between bg-emerald-950 px-6 pb-12 pt-20">
      <View>
        <Text className="text-sm font-semibold uppercase tracking-widest text-amber-300">
          Capitalia
        </Text>
        <Text className="mt-5 text-5xl font-bold leading-tight text-white">
          Votre argent, en perspective.
        </Text>
        <Text className="mt-5 text-lg leading-7 text-emerald-100">
          Simulez une épargne, comprenez les intérêts et avancez avec des
          chiffres clairs.
        </Text>
      </View>

      <Link href="/calculator" asChild>
        <Pressable
          className="items-center rounded-2xl bg-amber-400 px-5 py-4 active:bg-amber-500"
          accessibilityRole="button"
        >
          <Text className="text-base font-bold text-slate-950">
            Nouvelle simulation
          </Text>
        </Pressable>
      </Link>
      <Link href="/simulations" asChild>
        <Pressable className="mt-3 items-center rounded-2xl border border-emerald-300 px-5 py-4">
          <Text className="text-base font-bold text-white">
            Mes simulations
          </Text>
        </Pressable>
      </Link>
      <Link href={"/settings" as never} asChild>
        <Pressable className="mt-3 items-center rounded-2xl border border-emerald-300 px-5 py-4">
          <Text className="text-base font-bold text-white">Paramètres</Text>
        </Pressable>
      </Link>
    </View>
  );
}
