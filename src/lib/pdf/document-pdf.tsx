import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

import { formatPdfCurrency } from "@/lib/pdf/format-pdf";
import type { DocumentPdfData } from "@/lib/pdf/types";

const styles = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 60,
    paddingHorizontal: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#18181b",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  brandBlock: {
    flexDirection: "column",
  },
  brandLogo: {
    backgroundColor: "#4f46e5",
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "bold",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
    marginBottom: 6,
  },
  brandName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4f46e5",
  },
  brandSub: {
    fontSize: 9,
    color: "#71717a",
    marginTop: 4,
  },
  docMeta: {
    alignItems: "flex-end",
  },
  docTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4f46e5",
    marginBottom: 8,
  },
  metaLine: {
    fontSize: 9,
    color: "#52525b",
    marginBottom: 3,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 9,
    fontWeight: "bold",
    textTransform: "uppercase",
    color: "#71717a",
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  clientName: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 4,
  },
  clientLine: {
    fontSize: 9,
    color: "#52525b",
    marginBottom: 2,
  },
  table: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    borderRadius: 4,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f4f4f5",
    borderBottomWidth: 1,
    borderBottomColor: "#e4e4e7",
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#f4f4f5",
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  colDesc: { width: "46%" },
  colQty: { width: "12%", textAlign: "right" },
  colPu: { width: "21%", textAlign: "right" },
  colTotal: { width: "21%", textAlign: "right" },
  th: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#71717a",
    textTransform: "uppercase",
  },
  td: {
    fontSize: 9,
    color: "#18181b",
  },
  totalsWrap: {
    marginTop: 16,
    alignItems: "flex-end",
  },
  totalsBox: {
    width: 220,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    borderRadius: 4,
    padding: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  totalLabel: {
    fontSize: 9,
    color: "#71717a",
  },
  totalValue: {
    fontSize: 9,
    fontWeight: "bold",
  },
  totalTtcRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#e4e4e7",
  },
  totalTtcLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#4f46e5",
  },
  totalTtcValue: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#4f46e5",
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: "#e4e4e7",
    paddingTop: 10,
  },
  footerText: {
    fontSize: 7,
    color: "#a1a1aa",
    lineHeight: 1.4,
    textAlign: "center",
  },
});

interface DocumentPdfProps {
  data: DocumentPdfData;
}

export function DocumentPdf({ data }: DocumentPdfProps) {
  return (
    <Document
      title={`${data.titre} ${data.numero}`}
      author="FacturaPro"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.brandBlock}>
            <Text style={styles.brandLogo}>FP</Text>
            <Text style={styles.brandName}>FacturaPro</Text>
            <Text style={styles.brandSub}>
              Gestion commerciale — devis & facturation
            </Text>
            <Text style={styles.brandSub}>contact@facturapro.fr</Text>
          </View>
          <View style={styles.docMeta}>
            <Text style={styles.docTitle}>{data.titre}</Text>
            <Text style={styles.metaLine}>N° {data.numero}</Text>
            <Text style={styles.metaLine}>Date : {data.date}</Text>
            {data.dateEcheance ? (
              <Text style={styles.metaLine}>
                Échéance : {data.dateEcheance}
              </Text>
            ) : null}
            <Text style={styles.metaLine}>Statut : {data.statut}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Client</Text>
          <Text style={styles.clientName}>{data.client.nom}</Text>
          {data.client.email ? (
            <Text style={styles.clientLine}>{data.client.email}</Text>
          ) : null}
          {data.client.adresse ? (
            <Text style={styles.clientLine}>{data.client.adresse}</Text>
          ) : null}
          {data.client.ville ? (
            <Text style={styles.clientLine}>{data.client.ville}</Text>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Détail des prestations</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, styles.colDesc]}>Description</Text>
              <Text style={[styles.th, styles.colQty]}>Qté</Text>
              <Text style={[styles.th, styles.colPu]}>Prix unit. HT</Text>
              <Text style={[styles.th, styles.colTotal]}>Total HT</Text>
            </View>
            {data.lignes.map((ligne, index) => (
              <View key={index} style={styles.tableRow}>
                <Text style={[styles.td, styles.colDesc]}>
                  {ligne.description}
                </Text>
                <Text style={[styles.td, styles.colQty]}>{ligne.quantite}</Text>
                <Text style={[styles.td, styles.colPu]}>
                  {formatPdfCurrency(ligne.prixUnitaire)}
                </Text>
                <Text style={[styles.td, styles.colTotal]}>
                  {formatPdfCurrency(ligne.total)}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.totalsWrap}>
            <View style={styles.totalsBox}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Sous-total HT</Text>
                <Text style={styles.totalValue}>
                  {formatPdfCurrency(data.totaux.sousTotal)}
                </Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>TVA (20 %)</Text>
                <Text style={styles.totalValue}>
                  {formatPdfCurrency(data.totaux.tva)}
                </Text>
              </View>
              <View style={styles.totalTtcRow}>
                <Text style={styles.totalTtcLabel}>Total TTC</Text>
                <Text style={styles.totalTtcValue}>
                  {formatPdfCurrency(data.totaux.totalTTC)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>
            FacturaPro — Document généré automatiquement. En cas de retard de
            paiement, des pénalités pourront être appliquées conformément à la
            réglementation en vigueur. Indemnité forfaitaire pour frais de
            recouvrement : 40 € (clients professionnels). TVA non applicable,
            article 293 B du CGI le cas échéant — merci de votre confiance.
          </Text>
        </View>
      </Page>
    </Document>
  );
}
