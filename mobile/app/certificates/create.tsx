import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import MemberFormScreen from "../../components/members/MemberFormScreen";
import MemberPicker, { type PickedMember } from "../../components/members/MemberPicker";
import { apiErrors, Field, FormBanner, FormInput, FormSection, SubmitButton } from "../../components/forms/FormKit";
import { CERTIFICATE_META, CERTIFICATE_ORDER, createCertificate, type CertificateType } from "../../services/certificates";
import Colors from "../../theme/colors";

type Errors = Partial<Record<"member" | "certificate_type" | "observations" | "general", string>>;

// Aceita ?member=3&name=…&code=… para vir já com o membro escolhido
export default function CreateCertificateScreen() {
    const params = useLocalSearchParams<{ member?: string; name?: string; code?: string }>();
    const [member, setMember] = useState<PickedMember | null>(
        params.member && params.name ? { id: Number(params.member), full_name: params.name, member_code: params.code ?? "" } : null
    );
    const [type, setType] = useState<CertificateType | null>(null);
    const [observations, setObservations] = useState("");
    const [errors, setErrors] = useState<Errors>({});
    const [saving, setSaving] = useState(false);

    const submit = async (setDirty: (d: boolean) => void) => {
        const e: Errors = {};
        if (!member) e.member = "Escolha a pessoa.";
        if (!type) e.certificate_type = "Escolha o tipo de certidão.";
        if (Object.keys(e).length) return setErrors(e);

        setSaving(true);
        setErrors({});
        try {
            const created = await createCertificate({ member: member!.id, certificate_type: type!, observations: observations.trim() || null });
            setDirty(false);
            router.replace(`/certificates/${created.id}`);
        } catch (err) {
            setErrors(apiErrors(err, ["member", "certificate_type", "observations"]));
        } finally {
            setSaving(false);
        }
    };

    return (
        <MemberFormScreen
            title="Emitir certidão"
            subtitle="Com base no registo do livro"
            blockedText="Só a secretaria, o padre ou um administrador pode emitir certidões."
        >
            {({ setDirty }) => (
                <View>
                    <FormBanner message={errors.general} />

                    <FormSection title="Para quem">
                        <Field label="Membro" required error={errors.member}>
                            <MemberPicker
                                value={member}
                                onChange={(m) => { setMember(m); setDirty(true); setErrors((x) => ({ ...x, member: undefined, certificate_type: undefined })); }}
                                hasError={!!errors.member}
                            />
                        </Field>
                    </FormSection>

                    <FormSection title="Tipo de certidão">
                        <View style={styles.types}>
                            {CERTIFICATE_ORDER.map((t) => {
                                const meta = CERTIFICATE_META[t];
                                const sel = type === t;
                                return (
                                    <Pressable
                                        key={t}
                                        onPress={() => { setType(t); setDirty(true); setErrors((x) => ({ ...x, certificate_type: undefined })); }}
                                        style={[styles.type, sel && { borderColor: meta.color, backgroundColor: `${meta.color}14` }]}
                                        accessibilityRole="radio"
                                        accessibilityState={{ selected: sel }}
                                    >
                                        <View style={[styles.typeIcon, { backgroundColor: sel ? meta.color : "#F1ECE4" }]}>
                                            <MaterialCommunityIcons name={meta.icon as any} size={18} color={sel ? "#FFFFFF" : Colors.muted} />
                                        </View>
                                        <Text style={[styles.typeText, sel && { color: meta.color }]}>{meta.label}</Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                        {errors.certificate_type ? <Text style={styles.error}>{errors.certificate_type}</Text> : null}
                        <Text style={styles.hint}>
                            As certidões de sacramento usam a data, o celebrante e o livro, a folha e o número já registados em Sacramentos.
                        </Text>
                    </FormSection>

                    <FormSection title="Observações" hint="Aparecem no documento">
                        <Field label="Finalidade ou notas" error={errors.observations}>
                            <FormInput
                                value={observations}
                                onChangeText={(t) => { setObservations(t); setDirty(true); }}
                                placeholder="Ex.: Para fins de casamento"
                                multiline
                                style={{ minHeight: 80 }}
                            />
                        </Field>
                    </FormSection>

                    <SubmitButton label="Emitir certidão" onPress={() => submit(setDirty)} loading={saving} />
                </View>
            )}
        </MemberFormScreen>
    );
}

const styles = StyleSheet.create({
    types: { gap: 8 },
    type: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: 14, borderWidth: 1.5, borderColor: Colors.line, backgroundColor: "#FFFEFB" },
    typeIcon: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
    typeText: { flex: 1, fontSize: 15, fontWeight: "700", color: Colors.muted },
    error: { fontSize: 13, color: Colors.error, lineHeight: 19 },
    hint: { fontSize: 12, color: Colors.muted, lineHeight: 17 },
});