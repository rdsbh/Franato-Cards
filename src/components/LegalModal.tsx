import { useEffect } from 'react';
import { FileText, ShieldCheck, X } from 'lucide-react';
import { formatPhoneDisplay } from '../data/catalog';

export type LegalDocType = 'privacidade' | 'termos';

interface LegalModalProps {
  docType: LegalDocType | null;
  storeName: string;
  whatsappNumber: string;
  onClose: () => void;
  onSwitchDoc: (nextDoc: LegalDocType) => void;
}

export function LegalModal({
  docType,
  storeName,
  whatsappNumber,
  onClose,
  onSwitchDoc,
}: LegalModalProps) {
  useEffect(() => {
    if (!docType) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [docType, onClose]);

  if (!docType) return null;

  const formattedPhone = formatPhoneDisplay(whatsappNumber);
  const isPrivacy = docType === 'privacidade';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-[#16171C] border border-white/12 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4 bg-[#121318]">
          <div className="flex items-center gap-2.5">
            {isPrivacy ? (
              <ShieldCheck className="w-5 h-5 text-[#25D366] shrink-0" aria-hidden="true" />
            ) : (
              <FileText className="w-5 h-5 text-[#FF5A63] shrink-0" aria-hidden="true" />
            )}
            <h2
              id="legal-modal-title"
              className="font-display text-lg font-bold text-white tracking-tight"
            >
              {isPrivacy ? 'Política de Privacidade' : 'Termos e Condições de Uso'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/16 flex items-center justify-center text-zinc-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-white/8 flex items-center gap-2 bg-[#14151A]">
          <button
            type="button"
            onClick={() => onSwitchDoc('privacidade')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              isPrivacy
                ? 'bg-white text-[#111215] font-semibold'
                : 'bg-white/8 text-zinc-300 hover:text-white'
            }`}
          >
            Política de Privacidade
          </button>
          <button
            type="button"
            onClick={() => onSwitchDoc('termos')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              !isPrivacy
                ? 'bg-white text-[#111215] font-semibold'
                : 'bg-white/8 text-zinc-300 hover:text-white'
            }`}
          >
            Termos e Condições
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-sm text-zinc-300 leading-relaxed">
          {isPrivacy ? (
            <>
              <p className="text-xs text-zinc-400">
                Última atualização: dezembro de 2026 · {storeName}
              </p>

              <section className="space-y-1.5">
                <h3 className="font-display text-sm font-bold text-white">
                  1. Coleta e Uso de Informações
                </h3>
                <p>
                  A <strong>{storeName}</strong> coleta apenas as informações necessárias para
                  atendimento comercial, orçamento, conferência de arte gráfica e envio de pedidos
                  iniciados voluntariamente por você pelo WhatsApp ({formattedPhone}).
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-display text-sm font-bold text-white">
                  2. Armazenamento Local e Cookies de Medição
                </h3>
                <p>
                  Utilizamos armazenamento local do navegador para manter os itens selecionados no
                  seu carrinho entre acessos. Também utilizamos tags de medição e conversão (como
                  Google Tag / Google Ads) para avaliar o desempenho das campanhas e melhorar sua
                  experiência de navegação.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-display text-sm font-bold text-white">
                  3. Compartilhamento e Segurança dos Dados
                </h3>
                <p>
                  Não vendemos, alugamos ou compartilhamos seus dados pessoais ou arquivos enviados
                  com terceiros para fins alheios à produção gráfica, cobrança ou logística de
                  entrega do seu pedido.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-display text-sm font-bold text-white">
                  4. Direitos do Titular (LGPD)
                </h3>
                <p>
                  Em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você
                  pode solicitar confirmação, correção ou exclusão dos seus dados de atendimento a
                  qualquer momento entrando em contato pelo nosso WhatsApp oficial:{' '}
                  <span className="font-mono text-white">{formattedPhone}</span>.
                </p>
              </section>
            </>
          ) : (
            <>
              <p className="text-xs text-zinc-400">
                Última atualização: dezembro de 2026 · {storeName}
              </p>

              <section className="space-y-1.5">
                <h3 className="font-display text-sm font-bold text-white">
                  1. Funcionamento dos Pedidos
                </h3>
                <p>
                  Os produtos exibidos na vitrine permitem configurar formato, material, acabamento e
                  tiragem para cálculo imediato do valor estimado e envio direto do pedido para
                  conferência e fechamento via WhatsApp ({formattedPhone}).
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-display text-sm font-bold text-white">
                  2. Envio e Conferência de Arte
                </h3>
                <p>
                  A revisão de textos, telefones, imagens e informações contidas na arte enviada é de
                  responsabilidade do cliente. Nossa equipe realiza a conferência técnica de
                  fechamento de arquivo antes do envio para impressão. Caso solicite criação de arte,
                  a produção só começa após sua aprovação expressa.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-display text-sm font-bold text-white">
                  3. Prazos de Produção, Entrega e Variações Gráficas
                </h3>
                <p>
                  Os prazos de produção são contados em dias úteis após a aprovação final da arte e
                  confirmação do pagamento. Por se tratar de processo gráfico CMYK, podem ocorrer
                  pequenas variações de tonalidade em relação à tela de celulares/monitores e
                  margem milimétrica padrão de refile.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-display text-sm font-bold text-white">
                  4. Cancelamentos e Garantia de Impressão
                </h3>
                <p>
                  Por se tratarem de materiais gráficos personalizados, pedidos já aprovados e em
                  produção não podem ser cancelados. Caso haja defeito comprovado de impressão ou
                  divergência em relação ao arquivo aprovado, a <strong>{storeName}</strong> garante
                  a reimpressão ou solução adequada via suporte pelo WhatsApp{' '}
                  <span className="font-mono text-white">{formattedPhone}</span>.
                </p>
              </section>
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-white/10 bg-[#121318] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-white hover:bg-zinc-200 text-[#111215] text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
